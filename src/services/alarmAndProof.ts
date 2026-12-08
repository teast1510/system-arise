import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Notifications from 'expo-notifications';
import type { AlarmSettings } from '../state/hunterLogic.ts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function buildPcSoundUrl(pcServerUrl: string, soundFile: string): string {
  const cleanUrl = pcServerUrl.replace(/\/+$/, '');
  return `${cleanUrl}/sounds/${encodeURIComponent(soundFile)}`;
}

const RINGTONE_DIR = `${FileSystem.documentDirectory ?? ''}alarm_ringtones/`;

function safeLocalName(soundFile: string): string {
  return soundFile.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function downloadSoundToPhone(
  pcServerUrl: string,
  soundFile: string
): Promise<{ ok: boolean; localUri?: string; error?: string }> {
  try {
    if (!FileSystem.documentDirectory) {
      return { ok: false, error: 'Không truy cập được bộ nhớ máy.' };
    }
    await FileSystem.makeDirectoryAsync(RINGTONE_DIR, { intermediates: true });
    const destUri = `${RINGTONE_DIR}${safeLocalName(soundFile)}`;
    const url = buildPcSoundUrl(pcServerUrl, soundFile);
    const result = await FileSystem.downloadAsync(url, destUri);
    if (result.status !== 200) {
      return { ok: false, error: `Tải nhạc thất bại (HTTP ${result.status}).` };
    }
    return { ok: true, localUri: result.uri };
  } catch {
    return { ok: false, error: 'Không tải được nhạc từ laptop về điện thoại.' };
  }
}

export async function listDownloadedSounds(): Promise<string[]> {
  try {
    if (!FileSystem.documentDirectory) return [];
    const info = await FileSystem.getInfoAsync(RINGTONE_DIR);
    if (!info.exists) return [];
    return await FileSystem.readDirectoryAsync(RINGTONE_DIR);
  } catch {
    return [];
  }
}

export async function resolvePlayableSoundUri(
  localSoundUri: string | undefined,
  pcServerUrl: string,
  soundFile: string
): Promise<{ uri: string; source: 'phone' | 'pc' }> {
  if (localSoundUri) {
    try {
      const info = await FileSystem.getInfoAsync(localSoundUri);
      if (info.exists) {
        return { uri: localSoundUri, source: 'phone' };
      }
    } catch {
      // fall through
    }
  }
  const guessed = `${RINGTONE_DIR}${safeLocalName(soundFile)}`;
  try {
    const info = await FileSystem.getInfoAsync(guessed);
    if (info.exists) {
      return { uri: guessed, source: 'phone' };
    }
  } catch {
    // fall through
  }
  return { uri: buildPcSoundUrl(pcServerUrl, soundFile), source: 'pc' };
}

export async function fetchPcSounds(
  pcServerUrl: string
): Promise<{ ok: boolean; files: string[]; error?: string }> {
  const cleanUrl = pcServerUrl.replace(/\/+$/, '');
  if (!cleanUrl) return { ok: false, files: [], error: 'Chưa cấu hình địa chỉ PC server.' };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(`${cleanUrl}/sounds`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!resp.ok) return { ok: false, files: [], error: `Server trả về lỗi ${resp.status}` };
    const data = (await resp.json()) as { files?: string[] };
    return { ok: true, files: Array.isArray(data.files) ? data.files : [] };
  } catch {
    return { ok: false, files: [], error: 'Không kết nối được PC server (kiểm tra cùng Wi-Fi & cổng 4000).' };
  }
}

export async function syncDailyAlarms(alarm: AlarmSettings): Promise<{ ok: boolean; reason?: string }> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!alarm.enabled) return { ok: true };

    const perm = await Notifications.requestPermissionsAsync();
    if (perm.status !== 'granted') {
      return { ok: false, reason: 'Chưa cấp quyền thông báo trên iPhone.' };
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '[SYSTEM] GIỜ NGỦ PHỤC HỒI',
        body: 'Đã đến giờ tắt màn hình để kịp dậy sớm ngày mai (+XP Giấc Ngủ).',
        sound: true,
        data: { kind: 'sleep_reminder' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: alarm.sleepHour,
        minute: alarm.sleepMinute,
      },
    });

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '[SYSTEM] BÁO THỨC THỢ SĂN',
        body: 'Bấm vào thông báo để giải toán tắt báo thức!',
        sound: true,
        data: { kind: 'wake_alarm' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: alarm.wakeHour,
        minute: alarm.wakeMinute,
      },
    });

    return { ok: true };
  } catch {
    return { ok: false, reason: 'Không thể đặt lịch thông báo lúc này.' };
  }
}

export async function scheduleTestAlarmIn5s(): Promise<{ ok: boolean; reason?: string }> {
  try {
    const perm = await Notifications.requestPermissionsAsync();
    if (perm.status !== 'granted') {
      return { ok: false, reason: 'Chưa cấp quyền thông báo trên iPhone.' };
    }
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '[SYSTEM] TEST BÁO THỨC',
        body: 'Bấm vào thông báo này để mở màn hình giải toán & phát nhạc PC!',
        sound: true,
        data: { kind: 'wake_alarm' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
      },
    });
    return { ok: true };
  } catch {
    return { ok: false, reason: 'Không thể gửi thông báo test.' };
  }
}

export async function captureProofPhoto(
  track: string,
  pcServerUrl: string
): Promise<{ uri?: string; uploadedToPc: boolean; cancelled?: boolean; error?: string }> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    return { uploadedToPc: false, error: 'Chưa cấp quyền Camera. Bạn vẫn có thể hoàn thành không cần ảnh.' };
  }

  const res = await ImagePicker.launchCameraAsync({
    quality: 0.65,
    base64: true,
    allowsEditing: false,
  });

  if (res.canceled || !res.assets || res.assets.length === 0) {
    return { uploadedToPc: false, cancelled: true };
  }

  const asset = res.assets[0];
  let savedUri = asset.uri;

  // Persist permanently in app documents so iOS Caches cleanup never deletes it
  if (FileSystem.documentDirectory) {
    try {
      const proofDir = `${FileSystem.documentDirectory}quest_proofs/`;
      await FileSystem.makeDirectoryAsync(proofDir, { intermediates: true });
      const safeTrack = track.replace(/[^a-zA-Z0-9_-]/g, '_');
      const dest = `${proofDir}${Date.now()}_${safeTrack}.jpg`;
      await FileSystem.copyAsync({ from: asset.uri, to: dest });
      savedUri = dest;
    } catch {
      savedUri = asset.uri;
    }
  }

  // Also save a copy to iPhone Photos app (Thư viện Ảnh) if granted
  try {
    const mediaPerm = await MediaLibrary.requestPermissionsAsync(true);
    if (mediaPerm.granted) {
      await MediaLibrary.saveToLibraryAsync(savedUri);
    }
  } catch {
    // App-local copy is still preserved in savedUri
  }

  let uploadedToPc = false;

  if (asset.base64 && pcServerUrl.trim()) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      const cleanUrl = pcServerUrl.replace(/\/+$/, '');
      const resp = await fetch(`${cleanUrl}/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track,
          timestamp: new Date().toISOString(),
          imageBase64: asset.base64,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      uploadedToPc = resp.ok;
    } catch {
      uploadedToPc = false;
    }
  }

  return { uri: savedUri, uploadedToPc };
}
