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
  onAdjustDifficulty: (track: TrackId, delta: -1 | 1) => void;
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
  onAdjustDifficulty,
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

  const dailyQuests = getDailyQuestsForLevel(state.level, state.difficultyOffset);
  const selectedQuest = dailyQuests.find((q) => q.track === selectedTrack) ?? null;
  const doneCount = dailyQuests.filter((q) => state.dailyDone[q.track]).length;
  const bossDoneCount = state.bossStagesDone.filter(Boolean).length;

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Nhiệm vụ hôm nay</Text>
            <Text style={styles.subtitle}>
              Chọn bất kỳ nút nào để xem chi tiết & bấm giờ ({doneCount}/{DAILY_CLEAR_TARGET}+)
            </Text>
          </View>
          <View style={styles.lvPill}>
            <Text style={styles.lvText}>LV.{state.level}</Text>
          </View>
        </View>

        {/* Compact Tappable Quest Buttons */}
        <View style={styles.questList}>
          {dailyQuests.map((quest) => {
            const meta = TRACK_META[quest.track];
            const done = state.dailyDone[quest.track];
            const isTiming = activeTimer?.track === quest.track;
            const elapsed = isTiming ? getElapsedSec(quest.track) : 0;

            return (
              <Pressable
                key={quest.track}
                onPress={() => setSelectedTrack(quest.track)}
                style={({ pressed }) => [
                  styles.questBtn,
                  done && styles.questBtnDone,
                  isTiming && { borderColor: COLORS.cyan },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <View style={[styles.iconBox, { backgroundColor: `${meta.accent}1A`, borderColor: `${meta.accent}55` }]}>
                  <Ionicons
                    name={done ? 'checkmark' : meta.icon}
                    size={20}
                    color={done ? COLORS.emerald : meta.accent}
                  />
                </View>

                <View style={styles.questMid}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.questName, done && styles.doneName]}>{meta.name}</Text>
                    {quest.optional && <Text style={styles.optTag}>Tùy chọn</Text>}
                  </View>
                  <Text style={styles.questMini} numberOfLines={1}>
                    {isTiming ? `Đang bấm giờ • ${formatDuration(elapsed)}` : quest.title}
                  </Text>
                </View>

                <View style={styles.questRight}>
                  <Text style={[styles.xpBadge, done && { color: COLORS.emerald }]}>
                    {done ? 'XONG' : `+${quest.xp} XP`}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textDim} />
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Collapsible Boss Quest Button */}
        <Pressable
          onPress={() => setBossOpen((v) => !v)}
          style={({ pressed }) => [styles.bossToggle, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.bossToggleLeft}>
            <Ionicons name="flame" size={20} color={COLORS.crimson} />
            <View>
              <Text style={styles.bossToggleTitle}>BOSS: OTA 2 TẦNG (Hạn 17/12)</Text>
              <Text style={styles.bossToggleSub}>
                {bossDoneCount}/{BOSS_STAGES.length} chặng • +150 XP/chặng
              </Text>
            </View>
          </View>
          <Ionicons
            name={bossOpen ? 'chevron-up' : 'chevron-down'}
            size={20}
            color="#FCA5A5"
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
                    done && { opacity: 0.65 },
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <View
                    style={[
                      styles.stageCheck,
                      done && { backgroundColor: COLORS.emerald, borderColor: COLORS.emerald },
                    ]}
                  >
                    {done ? (
                      <Ionicons name="checkmark" size={14} color="#04120C" />
                    ) : (
                      <Text style={styles.stageIdx}>{idx + 1}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stageDay}>{stage.dayLabel}</Text>
                    <Text style={[styles.stageTitle, done && styles.doneName]} numberOfLines={1}>
                      {stage.title}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textDim} style={{ alignSelf: 'center' }} />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BossStageModal
        stage={selectedBossIdx !== null ? BOSS_STAGES[selectedBossIdx] : null}
        done={selectedBossIdx !== null ? state.bossStagesDone[selectedBossIdx] : false}
        pcServerUrl={state.pcServerUrl}
        onComplete={onCompleteBoss}
        onClose={() => setSelectedBossIdx(null)}
      />

      <QuestDetailModal
        quest={selectedQuest}
        done={selectedQuest ? state.dailyDone[selectedQuest.track] : false}
        offset={selectedQuest ? state.difficultyOffset[selectedQuest.track] : 0}
        alarm={state.alarm}
        pcServerUrl={state.pcServerUrl}
        activeTimer={activeTimer}
        getElapsedSec={getElapsedSec}
        onStartTimer={onStartTimer}
        onPauseTimer={onPauseTimer}
        onClearTimer={onClearTimer}
        onAdjustDifficulty={onAdjustDifficulty}
        onSaveAlarm={onSaveAlarm}
        onTestAlarmNow={onTestAlarmNow}
        onTestAlarmIn5s={onTestAlarmIn5s}
        onComplete={onCompleteDaily}
        onClose={() => setSelectedTrack(null)}
      />
    </SystemBackdrop>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  lvPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
  },
  lvText: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
  },
  questList: {
    gap: 10,
  },
  questBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 68,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(11, 19, 37, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.22)',
  },
  questBtnDone: {
    borderColor: 'rgba(52, 211, 153, 0.4)',
    backgroundColor: 'rgba(11, 24, 30, 0.75)',
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questMid: {
    flex: 1,
  },
  nameRow: {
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
    color: COLORS.emerald,
    textDecorationLine: 'line-through',
  },
  optTag: {
    color: '#D8B4FE',
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 99,
    backgroundColor: 'rgba(192, 132, 252, 0.16)',
  },
  questMini: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  questRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  xpBadge: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
  },
  bossToggle: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  bossToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bossToggleTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  bossToggleSub: {
    color: '#FCA5A5',
    fontSize: 12,
    marginTop: 2,
  },
  bossList: {
    marginTop: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(22, 11, 20, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    paddingHorizontal: 14,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(239, 68, 68, 0.16)',
  },
  stageCheck: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.crimson,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stageIdx: {
    color: '#FCA5A5',
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  stageDay: {
    color: '#FCA5A5',
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
  },
  stageTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  stageSpec: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
});
