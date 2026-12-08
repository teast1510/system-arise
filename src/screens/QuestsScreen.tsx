import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BOSS_STAGES,
  TRACK_META,
  getDailyQuestsForLevel,
  type TrackId,
} from '../data/progression.ts';
import {
  DAILY_CLEAR_TARGET,
  formatDuration,
  type AlarmSettings,
  type CompletionProof,
  type HunterState,
} from '../state/hunterLogic.ts';
import type { ActiveTimer } from '../state/useHunterStore.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';
import { SystemBackdrop } from '../components/SystemBackdrop.tsx';
import { QuestDetailModal } from '../components/QuestDetailModal.tsx';
import { BossStageModal } from '../components/BossStageModal.tsx';

interface QuestsScreenProps {
  state: HunterState;
  activeTimer: ActiveTimer | null;
  getElapsedSec: (track: TrackId) => number;
  onStartTimer: (track: TrackId) => void;
  onPauseTimer: () => void;
  onClearTimer: () => void;
  onCompleteDaily: (track: TrackId, proof?: CompletionProof) => void;
  onCompleteBoss: (stageIndex: number, proof?: CompletionProof) => void;
  onSaveAlarm: (patch: Partial<AlarmSettings>) => Promise<{ ok: boolean; reason?: string }>;
  onTestAlarmNow: () => void;
  onTestAlarmIn5s: () => void;
}

export function QuestsScreen({
  state,
  activeTimer,
  getElapsedSec,
  onStartTimer,
  onPauseTimer,
  onClearTimer,
  onCompleteDaily,
  onCompleteBoss,
  onSaveAlarm,
  onTestAlarmNow,
  onTestAlarmIn5s,
}: QuestsScreenProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId | null>(null);
  const [selectedBossIdx, setSelectedBossIdx] = useState<number | null>(null);
  const [bossOpen, setBossOpen] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!activeTimer?.startedAt) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [activeTimer?.startedAt]);

  void tick;

  const dailyQuests = getDailyQuestsForLevel(state.level);
  const selectedQuest = dailyQuests.find((q) => q.track === selectedTrack) ?? null;
  const doneCount = dailyQuests.filter((q) => state.dailyDone[q.track]).length;
  const bossDoneCount = state.bossStagesDone.filter(Boolean).length;
  const dailyPct = Math.min(100, Math.round((doneCount / DAILY_CLEAR_TARGET) * 100));

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Clean iOS Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateCaption}>
              {doneCount >= DAILY_CLEAR_TARGET
                ? 'Đã hoàn thành mục tiêu ngày ✓'
                : `Hoàn thành ${doneCount}/${DAILY_CLEAR_TARGET} để nhận +35 XP`}
            </Text>
            <Text style={styles.screenTitle}>Nhiệm vụ</Text>
          </View>
          <View style={styles.lvPill}>
            <Text style={styles.lvText}>LV.{state.level}</Text>
          </View>
        </View>

        {/* Subtle Daily Goal Bar */}
        <View style={styles.dailyBarTrack}>
          <View
            style={[
              styles.dailyBarFill,
              {
                width: `${dailyPct}%`,
                backgroundColor: doneCount >= DAILY_CLEAR_TARGET ? COLORS.emerald : COLORS.accent,
              },
            ]}
          />
        </View>

        {/* Grouped iOS Inset Quest List */}
        <View style={styles.groupCard}>
          {dailyQuests.map((quest, idx) => {
            const meta = TRACK_META[quest.track];
            const done = state.dailyDone[quest.track];
            const isTiming = activeTimer?.track === quest.track;
            const elapsed = isTiming ? getElapsedSec(quest.track) : 0;

            return (
              <Pressable
                key={quest.track}
                onPress={() => setSelectedTrack(quest.track)}
                style={({ pressed }) => [
                  styles.questRow,
                  idx > 0 && styles.rowBorder,
                  pressed && styles.rowPressed,
                ]}
              >
                <View
                  style={[
                    styles.iconSquircle,
                    done
                      ? { backgroundColor: COLORS.emeraldSoft }
                      : isTiming
                        ? { backgroundColor: COLORS.accentSoft }
                        : { backgroundColor: COLORS.surfaceRaised },
                  ]}
                >
                  <Ionicons
                    name={done ? 'checkmark' : meta.icon}
                    size={19}
                    color={done ? COLORS.emerald : isTiming ? COLORS.accent : COLORS.text}
                  />
                </View>

                <View style={styles.questMid}>
                  <View style={styles.titleLine}>
                    <Text style={[styles.questName, done && styles.doneName]}>{meta.name}</Text>
                    {quest.optional && <Text style={styles.optPill}>Tùy chọn</Text>}
                  </View>
                  <Text style={[styles.questSub, isTiming && { color: COLORS.accent }]} numberOfLines={1}>
                    {isTiming ? `Đang bấm giờ • ${formatDuration(elapsed)}` : quest.title}
                  </Text>
                </View>

                <View style={styles.rightCol}>
                  <Text style={[styles.xpText, done && { color: COLORS.emerald }]}>
                    {done ? 'Xong' : `+${quest.xp}`}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textDim} />
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Urgent Boss Section */}
        <Text style={styles.sectionTitle}>Boss KPI • Hạn 17/12</Text>
        <View style={styles.bossWrap}>
          <Pressable
            onPress={() => setBossOpen((v) => !v)}
            style={({ pressed }) => [styles.bossHeader, pressed && styles.rowPressed]}
          >
            <View style={styles.bossIcon}>
              <Ionicons name="flame" size={19} color={COLORS.crimson} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bossTitle}>OTA 2 Tầng (GPDK045)</Text>
              <Text style={styles.bossSub}>
                {bossDoneCount}/{BOSS_STAGES.length} chặng • +150 XP mỗi chặng
              </Text>
            </View>
            <Ionicons
              name={bossOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>

          {bossOpen && (
            <View style={styles.bossList}>
              {BOSS_STAGES.map((stage, idx) => {
                const done = state.bossStagesDone[idx];
                return (
                  <Pressable
                    key={stage.id}
                    onPress={() => setSelectedBossIdx(idx)}
                    style={({ pressed }) => [
                      styles.stageRow,
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.stageBadge,
                        done && { backgroundColor: COLORS.emeraldSoft, borderColor: COLORS.emerald },
                      ]}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={14} color={COLORS.emerald} />
                      ) : (
                        <Text style={styles.stageNum}>{idx + 1}</Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stageDay}>{stage.dayLabel}</Text>
                      <Text style={[styles.stageTitle, done && styles.doneName]} numberOfLines={1}>
                        {stage.title}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={COLORS.textDim} />
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <QuestDetailModal
        quest={selectedQuest}
        done={selectedQuest ? state.dailyDone[selectedQuest.track] : false}
        alarm={state.alarm}
        pcServerUrl={state.pcServerUrl}
        activeTimer={activeTimer}
        getElapsedSec={getElapsedSec}
        onStartTimer={onStartTimer}
        onPauseTimer={onPauseTimer}
        onClearTimer={onClearTimer}
        onSaveAlarm={onSaveAlarm}
        onTestAlarmNow={onTestAlarmNow}
        onTestAlarmIn5s={onTestAlarmIn5s}
        onComplete={onCompleteDaily}
        onClose={() => setSelectedTrack(null)}
      />

      <BossStageModal
        stage={selectedBossIdx !== null ? BOSS_STAGES[selectedBossIdx] : null}
        done={selectedBossIdx !== null ? state.bossStagesDone[selectedBossIdx] : false}
        pcServerUrl={state.pcServerUrl}
        onComplete={onCompleteBoss}
        onClose={() => setSelectedBossIdx(null)}
      />
    </SystemBackdrop>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  dateCaption: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  screenTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  lvPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: COLORS.accentSoft,
  },
  lvText: {
    color: COLORS.blue,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
  },
  dailyBarTrack: {
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
    marginBottom: 18,
  },
  dailyBarFill: {
    height: '100%',
    borderRadius: 99,
  },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  questRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 68,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  rowPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  iconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questMid: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  questName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  doneName: {
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
  optPill: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceRaised,
  },
  questSub: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  xpText: {
    color: COLORS.blue,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 10,
    marginLeft: 4,
  },
  bossWrap: {
    backgroundColor: COLORS.crimsonSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.crimsonBorder,
    overflow: 'hidden',
  },
  bossHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  bossIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.crimsonSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bossTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  bossSub: {
    color: '#F29BA2',
    fontSize: 12,
    marginTop: 2,
  },
  bossList: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 77, 90, 0.16)',
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  stageBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.crimsonBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageNum: {
    color: '#F29BA2',
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  stageDay: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '600',
  },
  stageTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
});
