import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  createAudioPlayer,
  setAudioModeAsync,
  setIsAudioActiveAsync,
  type AudioPlayer,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { BUNDLED_SOUNDS } from '../data/bundledSounds.ts';
import {
  checkMathAnswer,
  generateMathChallenge,
  type MathChallenge,
} from '../data/mathChallenge.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';

interface AlarmRingModalProps {
  visible: boolean;
  soundFile: string;
  volume: number;
  onSolved: () => void;
}

export function AlarmRingModal({
  visible,
  soundFile,
  volume,
  onSolved,
}: AlarmRingModalProps) {
  const [challenge, setChallenge] = useState<MathChallenge>(() => generateMathChallenge());
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<string>('Đang bật loa iPhone...');
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    if (!visible) return;

    setChallenge(generateMathChallenge());
    setAnswer('');
    setErrorMsg(null);

    let cancelled = false;

    const startAlarmAudio = async () => {
      try {
        await setIsAudioActiveAsync(true);
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          allowsRecording: false,
        });

        const picked =
          BUNDLED_SOUNDS.find((s) => s.id === soundFile) ?? BUNDLED_SOUNDS[0];
        if (!picked || cancelled) return;

        setAudioStatus(`Đang nạp âm thanh: ${picked.label}`);

        const player = createAudioPlayer(picked.asset, { keepAudioSessionActive: true });
        player.loop = true;
        player.volume = Math.max(0.1, Math.min(1, volume));
        playerRef.current = player;

        const sub = player.addListener('playbackStatusUpdate', (status) => {
          if (cancelled) return;
          if (status.isLoaded && !status.playing) {
            player.volume = Math.max(0.1, Math.min(1, volume));
            player.play();
          }
          if (status.playing) {
            setAudioStatus(`Đang kêu trên loa iPhone: ${picked.label}`);
          }
        });

        player.play();
        if (player.playing) {
          setAudioStatus(`Đang kêu trên loa iPhone: ${picked.label}`);
        }

        (player as AudioPlayer & { _sub?: { remove: () => void } })._sub = sub;
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : 'Lỗi phát âm thanh';
          setAudioStatus(`Lỗi loa (${msg}) — đang rung báo thức`);
        }
      }
    };

    startAlarmAudio();

    const hapticLoop = setInterval(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }, 1800);

    return () => {
      cancelled = true;
      clearInterval(hapticLoop);
      const p = playerRef.current as (AudioPlayer & { _sub?: { remove: () => void } }) | null;
      playerRef.current = null;
      if (p) {
        try {
          p._sub?.remove();
          p.pause();
          p.remove();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, [visible, soundFile, volume]);

  const handleSubmit = () => {
    if (checkMathAnswer(challenge, answer)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onSolved();
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setErrorMsg('Chưa đúng! Tính lại để tắt báo thức.');
    setAnswer('');
  };

  if (!visible) return null;

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <View style={styles.card}>
          <View style={styles.badgeRow}>
            <Ionicons name="alarm" size={18} color={COLORS.crimson} />
            <Text style={styles.badgeText}>SYSTEM // WAKE UP ALARM</Text>
          </View>

          <Text style={styles.subText}>{audioStatus}</Text>
          <Text style={styles.volText}>Âm lượng: {Math.round(volume * 100)}%</Text>

          <View style={styles.mathBox}>
            <Text style={styles.mathLabel}>GIẢI TOÁN ĐỂ TẮT BÁO THỨC</Text>
            <Text style={styles.mathPrompt}>{challenge.prompt}</Text>
          </View>

          <TextInput
            value={answer}
            onChangeText={(t) => {
              setAnswer(t);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Nhập đáp án..."
            placeholderTextColor={COLORS.textDim}
            keyboardType="number-pad"
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            style={styles.input}
          />

          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.submitText}>XÁC NHẬN TẮT BÁO THỨC</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A050C',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#160B18',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.crimson,
    padding: 24,
    alignItems: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  badgeText: {
    color: COLORS.crimson,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  subText: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
  volText: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 11,
    marginTop: 4,
  },
  mathBox: {
    width: '100%',
    marginTop: 20,
    marginBottom: 16,
    paddingVertical: 18,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(6, 9, 19, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    alignItems: 'center',
  },
  mathLabel: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  mathPrompt: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 34,
    fontWeight: '900',
  },
  input: {
    width: '100%',
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderBright,
    backgroundColor: '#050814',
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  submitBtn: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitText: {
    color: '#04101C',
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
