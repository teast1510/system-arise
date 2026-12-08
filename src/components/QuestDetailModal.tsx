import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  DIFFICULTY_LABELS,
  TRACK_META,
  type DailyQuestSpec,
  type TrackId,
} from '../data/progression.ts';
import {
  formatDuration,
  type AlarmSettings,
  type CompletionProof,
} from '../state/hunterLogic.ts';
import type { ActiveTimer } from '../state/useHunterStore.ts';
import { BUNDLED_SOUNDS } from '../data/bundledSounds.ts';
import {
  captureProofPhoto,
  scheduleTestAlarmIn5s,
} from '../services/alarmAndProof.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';

interface QuestDetailModalProps {
  quest: DailyQuestSpec | null;
  done: boolean;
  offset: number;
  alarm: AlarmSettings;
  pcServerUrl: string;
  activeTimer: ActiveTimer | null;
  getElapsedSec: (track: TrackId) => number;
  onStartTimer: (track: TrackId) => void;
  onPauseTimer: () => void;
  onClearTimer: () => void;
  onAdjustDifficulty: (track: TrackId, delta: -1 | 1) => void;
  onSaveAlarm: (patch: Partial<AlarmSettings>) => Promise<{ ok: boolean; reason?: string }>;
  onTestAlarmNow: () => void;
  onTestAlarmIn5s: () => void;
  onComplete: (track: TrackId, proof?: CompletionProof) => void;
  onClose: () => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function stepTime(hour: number, minute: number, deltaMin: number): { hour: number; minute: number } {
  const total = (hour * 60 + minute + deltaMin + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

export function QuestDetailModal({
  quest,
  done,
  offset,
  alarm,
  pcServerUrl,
  activeTimer,
  getElapsedSec,
  onStartTimer,
  onPauseTimer,
  onClearTimer,
  onAdjustDifficulty,
  onSaveAlarm,
  onTestAlarmNow,
  onTestAlarmIn5s,
  onComplete,
  onClose,
}: QuestDetailModalProps) {
  const [tick, setTick] = useState(0);
  const [capturing, setCapturing] = useState(false);

  const isRunningThis = Boolean(quest && activeTimer?.track === quest.track && activeTimer.startedAt);

  useEffect(() => {
    if (!quest || !isRunningThis) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [quest, isRunningThis]);

  if (!quest) return null;

  const meta = TRACK_META[quest.track];
  const elapsedSec = getElapsedSec(quest.track);
  void tick;

  const handleCaptureAndFinish = async () => {
    setCapturing(true);
    try {
      const result = await captureProofPhoto(quest.track, pcServerUrl);
      if (result.cancelled) return;
      if (result.error) {
        Alert.alert('Camera', result.error);
        return;
      }
      onComplete(quest.track, {
        durationSec: elapsedSec,
        photoUri: result.uri,
        uploadedToPc: result.uploadedToPc,
      });
      onClose();
    } finally {
      setCapturing(false);
    }
  };

  const handleFinishNoPhoto = () => {
    onComplete(quest.track, { durationSec: elapsedSec });
    onClose();
  };

  const handleToggleAlarm = async (val: boolean) => {
    const res = await onSaveAlarm({ enabled: val });
    if (!res.ok && res.reason) {
      Alert.alert('Báo thức', res.reason);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody}>
            <View style={styles.headerRow}>
              <View style={[styles.iconCircle, { borderColor: meta.accent }]}>
                <Ionicons name={meta.icon} size={20} color={meta.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.trackLabel, { color: meta.accent }]}>
                  {meta.name.toUpperCase()} • {meta.stat}
                </Text>
                <Text style={styles.title}>{quest.title}</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>

            <Text style={styles.targetText}>{quest.target}</Text>

            {/* Difficulty & Dynamic XP */}
            <View style={styles.block}>
              <View style={styles.blockTop}>
                <Text style={styles.blockTitle}>Độ khó & EXP thưởng</Text>
                <Text style={styles.xpBig}>+{quest.xp} XP</Text>
              </View>
              <View style={styles.diffRow}>
                <Pressable
                  onPress={() => onAdjustDifficulty(quest.track, -1)}
                  disabled={offset <= -2 || done}
                  style={[styles.stepBtn, (offset <= -2 || done) && styles.disabled]}
                >
                  <Ionicons name="remove" size={18} color={COLORS.text} />
                </Pressable>
                <View style={styles.diffCenter}>
                  <Text style={styles.diffValue}>{DIFFICULTY_LABELS[offset] ?? 'Chuẩn'}</Text>
                  <Text style={styles.diffSub}>Bậc {quest.tier + 1}/10</Text>
                </View>
                <Pressable
                  onPress={() => onAdjustDifficulty(quest.track, 1)}
                  disabled={offset >= 2 || done}
                  style={[styles.stepBtn, (offset >= 2 || done) && styles.disabled]}
                >
                  <Ionicons name="add" size={18} color={COLORS.text} />
                </Pressable>
              </View>
            </View>

            {/* Alarm controls for Sleep quest */}
            {quest.track === 'sleep' && (
              <View style={styles.block}>
                <View style={styles.blockTop}>
                  <Text style={styles.blockTitle}>Báo thức hằng ngày (iOS)</Text>
                  <Switch
                    value={alarm.enabled}
                    onValueChange={handleToggleAlarm}
                    trackColor={{ false: '#1E293B', true: 'rgba(0, 229, 255, 0.45)' }}
                    thumbColor={alarm.enabled ? COLORS.cyan : '#94A3B8'}
                  />
                </View>

                <View style={styles.alarmRow}>
                  <Text style={styles.alarmLabel}>Giờ đi ngủ</Text>
                  <View style={styles.timeStepper}>
                    <Pressable
                      onPress={() => {
                        const t = stepTime(alarm.sleepHour, alarm.sleepMinute, -15);
                        onSaveAlarm({ sleepHour: t.hour, sleepMinute: t.minute });
                      }}
                      style={styles.miniStep}
                    >
                      <Text style={styles.miniStepText}>-15p</Text>
                    </Pressable>
                    <Text style={styles.timeValue}>
                      {pad2(alarm.sleepHour)}:{pad2(alarm.sleepMinute)}
                    </Text>
                    <Pressable
                      onPress={() => {
                        const t = stepTime(alarm.sleepHour, alarm.sleepMinute, 15);
                        onSaveAlarm({ sleepHour: t.hour, sleepMinute: t.minute });
                      }}
                      style={styles.miniStep}
                    >
                      <Text style={styles.miniStepText}>+15p</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={[styles.alarmRow, { marginTop: 10 }]}>
                  <Text style={styles.alarmLabel}>Giờ thức dậy</Text>
                  <View style={styles.timeStepper}>
                    <Pressable
                      onPress={() => {
                        const t = stepTime(alarm.wakeHour, alarm.wakeMinute, -15);
                        onSaveAlarm({ wakeHour: t.hour, wakeMinute: t.minute });
                      }}
                      style={styles.miniStep}
                    >
                      <Text style={styles.miniStepText}>-15p</Text>
                    </Pressable>
                    <Text style={styles.timeValue}>
                      {pad2(alarm.wakeHour)}:{pad2(alarm.wakeMinute)}
                    </Text>
                    <Pressable
                      onPress={() => {
                        const t = stepTime(alarm.wakeHour, alarm.wakeMinute, 15);
                        onSaveAlarm({ wakeHour: t.hour, wakeMinute: t.minute });
                      }}
                      style={styles.miniStep}
                    >
                      <Text style={styles.miniStepText}>+15p</Text>
                    </Pressable>
                  </View>
                </View>

                {/* Volume stepper */}
                <View style={[styles.alarmRow, { marginTop: 12 }]}>
                  <Text style={styles.alarmLabel}>Âm lượng</Text>
                  <View style={styles.timeStepper}>
                    <Pressable
                      onPress={() => onSaveAlarm({ volume: Math.max(0.1, Math.round((alarm.volume - 0.1) * 10) / 10) })}
                      style={styles.miniStep}
                    >
                      <Text style={styles.miniStepText}>-10%</Text>
                    </Pressable>
                    <Text style={styles.timeValue}>{Math.round(alarm.volume * 100)}%</Text>
                    <Pressable
                      onPress={() => onSaveAlarm({ volume: Math.min(1.0, Math.round((alarm.volume + 0.1) * 10) / 10) })}
                      style={styles.miniStep}
                    >
                      <Text style={styles.miniStepText}>+10%</Text>
                    </Pressable>
                  </View>
                </View>

                {/* Bundled Alarm Sounds (synced from alarm-sounds/) */}
                <View style={{ marginTop: 14 }}>
                  <Text style={[styles.alarmLabel, { marginBottom: 8 }]}>
                    Nhạc báo thức trên iPhone ({BUNDLED_SOUNDS.length} bài)
                  </Text>
                  <View style={styles.soundList}>
                    {BUNDLED_SOUNDS.map((sound) => {
                      const active = alarm.soundFile === sound.id;
                      return (
                        <Pressable
                          key={sound.id}
                          onPress={() => onSaveAlarm({ soundFile: sound.id })}
                          style={[styles.soundChip, active && styles.soundChipActive]}
                        >
                          <Ionicons
                            name={active ? 'musical-note' : 'musical-note-outline'}
                            size={14}
                            color={active ? COLORS.cyan : COLORS.textMuted}
                          />
                          <Text
                            style={[styles.soundChipText, active && { color: COLORS.cyan }]}
                            numberOfLines={1}
                          >
                            {sound.label}
                          </Text>
                          {active && <Text style={styles.soundStateText}>Đang chọn ✓</Text>}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* Test Alarm Buttons */}
                <View style={[styles.timerBtns, { marginTop: 14 }]}>
                  <Pressable
                    onPress={() => {
                      onClose();
                      onTestAlarmNow();
                    }}
                    style={[styles.timerBtn, styles.startBtn]}
                  >
                    <Ionicons name="volume-high" size={16} color={COLORS.cyan} />
                    <Text style={[styles.timerBtnText, { color: COLORS.cyan }]}>Test ngay</Text>
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      onClose();
                      onTestAlarmIn5s();
                      await scheduleTestAlarmIn5s();
                    }}
                    style={[styles.timerBtn, styles.pauseBtn]}
                  >
                    <Ionicons name="notifications-outline" size={16} color={COLORS.amber} />
                    <Text style={[styles.timerBtnText, { color: COLORS.amber }]}>Test 5 giây</Text>
                  </Pressable>
                </View>

                <Text style={styles.shortcutHint}>
                  Phím tắt iOS (Mở URL): exp://192.168.2.53:8081/--/?alarm=1
                </Text>
              </View>
            )}

            {/* Stopwatch Timer */}
            {!done && (
              <View style={styles.block}>
                <View style={styles.blockTop}>
                  <Text style={styles.blockTitle}>Bấm giờ thực hiện</Text>
                  <Text style={styles.timerReadout}>{formatDuration(elapsedSec)}</Text>
                </View>
                <View style={styles.timerBtns}>
                  {isRunningThis ? (
                    <Pressable onPress={onPauseTimer} style={[styles.timerBtn, styles.pauseBtn]}>
                      <Ionicons name="pause" size={16} color={COLORS.amber} />
                      <Text style={[styles.timerBtnText, { color: COLORS.amber }]}>Tạm dừng</Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => onStartTimer(quest.track)}
                      style={[styles.timerBtn, styles.startBtn]}
                    >
                      <Ionicons name="play" size={16} color={COLORS.cyan} />
                      <Text style={[styles.timerBtnText, { color: COLORS.cyan }]}>
                        {elapsedSec > 0 ? 'Tiếp tục' : 'Bắt đầu bấm giờ'}
                      </Text>
                    </Pressable>
                  )}
                  {elapsedSec > 0 && (
                    <Pressable onPress={onClearTimer} style={styles.resetTimerBtn}>
                      <Ionicons name="refresh" size={16} color={COLORS.textMuted} />
                    </Pressable>
                  )}
                </View>
              </View>
            )}

            {/* Completion CTAs */}
            {done ? (
              <View style={styles.doneBanner}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.emerald} />
                <Text style={styles.doneBannerText}>Đã hoàn thành nhiệm vụ này hôm nay</Text>
              </View>
            ) : (
              <View style={styles.ctaGroup}>
                <Pressable
                  onPress={handleCaptureAndFinish}
                  disabled={capturing}
                  style={({ pressed }) => [styles.primaryCta, pressed && { opacity: 0.85 }]}
                >
                  {capturing ? (
                    <ActivityIndicator color="#04101C" />
                  ) : (
                    <>
                      <Ionicons name="camera" size={18} color="#04101C" />
                      <Text style={styles.primaryCtaText}>
                        Chụp ảnh xác nhận & Hoàn thành (+{quest.xp} XP)
                      </Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  onPress={handleFinishNoPhoto}
                  disabled={capturing}
                  style={({ pressed }) => [styles.secondaryCta, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.secondaryCtaText}>Hoàn thành không cần ảnh</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 5, 14, 0.78)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0A1326',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    maxHeight: '86%',
    paddingTop: 10,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(148, 163, 184, 0.35)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetBody: {
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(6, 9, 19, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackLabel: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetText: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 14,
    marginBottom: 16,
  },
  block: {
    backgroundColor: 'rgba(16, 27, 51, 0.85)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
    padding: 14,
    marginBottom: 12,
  },
  blockTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  blockTitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  xpBig: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '900',
  },
  diffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(6, 9, 19, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
  diffCenter: {
    alignItems: 'center',
  },
  diffValue: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  diffSub: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 11,
    marginTop: 2,
  },
  alarmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alarmLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  timeStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniStep: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(6, 9, 19, 0.65)',
  },
  miniStepText: {
    color: COLORS.blue,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  timeValue: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '800',
    minWidth: 56,
    textAlign: 'center',
  },
  timerReadout: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 22,
    fontWeight: '900',
  },
  timerBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  timerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
  },
  startBtn: {
    borderColor: 'rgba(0, 229, 255, 0.45)',
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
  },
  pauseBtn: {
    borderColor: 'rgba(245, 158, 11, 0.45)',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  timerBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  resetTimerBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
  },
  doneBannerText: {
    color: COLORS.emerald,
    fontWeight: '700',
    fontSize: 14,
  },
  ctaGroup: {
    marginTop: 6,
    gap: 10,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.cyan,
  },
  primaryCtaText: {
    color: '#04101C',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryCta: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCtaText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  soundErr: {
    color: '#FCA5A5',
    fontSize: 12,
  },
  soundList: {
    gap: 6,
  },
  soundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(6, 9, 19, 0.65)',
  },
  soundChipActive: {
    borderColor: COLORS.cyan,
    backgroundColor: 'rgba(0, 229, 255, 0.12)',
  },
  soundChipText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  soundStateText: {
    color: COLORS.emerald,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
  },
  shortcutHint: {
    marginTop: 10,
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 10,
    lineHeight: 15,
  },
});
