import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BossStageSpec } from '../data/progression.ts';
import { formatDuration, type CompletionProof } from '../state/hunterLogic.ts';
import { captureProofPhoto } from '../services/alarmAndProof.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';

interface BossStageModalProps {
  stage: BossStageSpec | null;
  done: boolean;
  pcServerUrl: string;
  onComplete: (stageIndex: number, proof?: CompletionProof) => void;
  onClose: () => void;
}

export function BossStageModal({
  stage,
  done,
  pcServerUrl,
  onComplete,
  onClose,
}: BossStageModalProps) {
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    setRunning(false);
    setElapsedSec(0);
  }, [stage?.id]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  if (!stage) return null;

  const handleCaptureAndFinish = async () => {
    setCapturing(true);
    try {
      const res = await captureProofPhoto(`boss_ota_stage_${stage.id + 1}`, pcServerUrl);
      if (res.cancelled) return;
      if (res.error) {
        Alert.alert('Camera', res.error);
        return;
      }
      setRunning(false);
      onComplete(stage.id, {
        durationSec: elapsedSec,
        photoUri: res.uri,
        uploadedToPc: res.uploadedToPc,
      });
      onClose();
    } finally {
      setCapturing(false);
    }
  };

  const handleFinishNoPhoto = () => {
    setRunning(false);
    onComplete(stage.id, { durationSec: elapsedSec });
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <View style={styles.headerRow}>
              <View style={styles.iconBox}>
                <Ionicons name="flame" size={20} color={COLORS.crimson} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.dayLabel}>
                  BOSS OTA • CHẶNG {stage.id + 1}/9 • {stage.dayLabel}
                </Text>
                <Text style={styles.title}>{stage.title}</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>

            <View style={styles.specBox}>
              <Text style={styles.specLabel}>CHỈ TIÊU GPDK045</Text>
              <Text style={styles.specText}>{stage.specTarget}</Text>
              <Text style={styles.rewardText}>Phần thưởng: +{stage.xp} XP • +3 INT</Text>
            </View>

            {!done && (
              <View style={styles.timerBox}>
                <View style={styles.timerTop}>
                  <Text style={styles.timerLabel}>Bấm giờ thiết kế / mô phỏng</Text>
                  <Text style={styles.timerVal}>{formatDuration(elapsedSec)}</Text>
                </View>
                <View style={styles.timerBtns}>
                  <Pressable
                    onPress={() => setRunning((r) => !r)}
                    style={[styles.timerBtn, running ? styles.pauseBtn : styles.startBtn]}
                  >
                    <Ionicons
                      name={running ? 'pause' : 'play'}
                      size={16}
                      color={running ? COLORS.amber : COLORS.cyan}
                    />
                    <Text style={[styles.timerBtnText, { color: running ? COLORS.amber : COLORS.cyan }]}>
                      {running ? 'Tạm dừng' : elapsedSec > 0 ? 'Tiếp tục' : 'Bắt đầu bấm giờ'}
                    </Text>
                  </Pressable>
                  {elapsedSec > 0 && (
                    <Pressable
                      onPress={() => {
                        setRunning(false);
                        setElapsedSec(0);
                      }}
                      style={styles.resetBtn}
                    >
                      <Ionicons name="refresh" size={16} color={COLORS.textMuted} />
                    </Pressable>
                  )}
                </View>
              </View>
            )}

            {done ? (
              <View style={styles.doneBanner}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.emerald} />
                <Text style={styles.doneText}>Đã hoàn thành chặng Boss này</Text>
              </View>
            ) : (
              <View style={styles.ctaGroup}>
                <Pressable
                  onPress={handleCaptureAndFinish}
                  disabled={capturing}
                  style={({ pressed }) => [styles.primaryCta, pressed && { opacity: 0.85 }]}
                >
                  {capturing ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="camera" size={18} color="#FFFFFF" />
                      <Text style={styles.primaryCtaText}>
                        Chụp ảnh waveform & Hoàn thành (+{stage.xp} XP)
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
    backgroundColor: '#130B16',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: COLORS.crimsonBorder,
    maxHeight: '84%',
    paddingTop: 10,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(252, 165, 165, 0.35)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.crimsonBorder,
    backgroundColor: COLORS.crimsonSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    color: '#FCA5A5',
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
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
  specBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  specLabel: {
    color: '#FCA5A5',
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  specText: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
  },
  rewardText: {
    color: COLORS.amber,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
  },
  timerBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 27, 51, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.22)',
  },
  timerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  timerLabel: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  timerVal: {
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
  resetBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBanner: {
    marginTop: 16,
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
  doneText: {
    color: COLORS.emerald,
    fontWeight: '700',
    fontSize: 14,
  },
  ctaGroup: {
    marginTop: 16,
    gap: 10,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.crimson,
  },
  primaryCtaText: {
    color: '#FFFFFF',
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
});
