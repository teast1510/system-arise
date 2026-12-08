import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BOSS_DEADLINE,
  BOSS_STAGES,
  TRACK_META,
  TRACK_ORDER,
  getHunterRank,
  xpForNextLevel,
} from '../data/progression.ts';
import { DAILY_CLEAR_TARGET, type HunterState } from '../state/hunterLogic.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';
import { SystemBackdrop } from '../components/SystemBackdrop.tsx';
import { XpBar } from '../components/XpBar.tsx';

interface StatusScreenProps {
  state: HunterState;
  onGoToQuests: () => void;
}

const STAT_LIST: Array<{ key: 'INT' | 'AGI' | 'STR' | 'SEN'; label: string; color: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'INT', label: 'Học tập', color: '#38BDF8', icon: 'hardware-chip-outline' },
  { key: 'AGI', label: 'Chạy bộ', color: '#34D399', icon: 'walk-outline' },
  { key: 'STR', label: 'Calis', color: '#F59E0B', icon: 'barbell-outline' },
  { key: 'SEN', label: 'Kỷ luật', color: '#A78BFA', icon: 'alarm-outline' },
];

function getDaysRemaining(): number {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const deadlineUtc = Date.parse(`${BOSS_DEADLINE}T00:00:00Z`);
  return Math.max(0, Math.round((deadlineUtc - todayUtc) / 86_400_000));
}

export function StatusScreen({ state, onGoToQuests }: StatusScreenProps) {
  const rank = getHunterRank(state.level);
  const neededXp = xpForNextLevel(state.level);
  const dailyDoneCount = TRACK_ORDER.filter((t) => state.dailyDone[t]).length;
  const bossDoneCount = state.bossStagesDone.filter(Boolean).length;
  const studyHours = (state.studySecondsToday / 3600).toFixed(1);
  const daysLeft = getDaysRemaining();

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>SYSTEM // ARISE • {state.activeDate}</Text>
            <Text style={[styles.rankLine, { color: rank.color }]}>
              {rank.rank}-RANK • {rank.title}
            </Text>
          </View>
          <View style={styles.streakPill}>
            <Ionicons name="flame" size={14} color={COLORS.amber} />
            <Text style={styles.streakText}>{state.streak}d</Text>
          </View>
        </View>

        {/* Hero Level Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.levelLabel}>LEVEL</Text>
              <Text style={styles.levelNum}>{state.level}</Text>
            </View>
            <View style={styles.metricsCol}>
              <View style={styles.metricRow}>
                <Text style={styles.metricKey}>Hôm nay</Text>
                <Text style={styles.metricVal}>
                  {dailyDoneCount}/{DAILY_CLEAR_TARGET}+ quest
                </Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricKey}>Học tập</Text>
                <Text style={styles.metricVal}>{studyHours} / 5.5h</Text>
              </View>
            </View>
          </View>
          <XpBar currentXp={state.xp} neededXp={neededXp} level={state.level} />
        </View>

        {/* Compact Boss CTA */}
        <Pressable
          onPress={onGoToQuests}
          style={({ pressed }) => [
            styles.bossChip,
            state.bossCleared && styles.bossChipDone,
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.bossLeft}>
            <Ionicons
              name={state.bossCleared ? 'trophy' : 'warning'}
              size={18}
              color={state.bossCleared ? COLORS.emerald : COLORS.crimson}
            />
            <View>
              <Text style={styles.bossTitle}>OTA 2 TẦNG (GPDK045)</Text>
              <Text style={styles.bossSub}>
                {state.bossCleared
                  ? 'Đã hoàn tất KPI • [OTA ARCHITECT]'
                  : `Còn ${daysLeft} ngày (17/12) • ${bossDoneCount}/${BOSS_STAGES.length} chặng`}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </Pressable>

        {/* 2x2 Minimal Stat Tiles */}
        <View style={styles.statGrid}>
          {STAT_LIST.map((s) => (
            <View key={s.key} style={styles.statTile}>
              <View style={styles.statTop}>
                <Ionicons name={s.icon} size={16} color={s.color} />
                <Text style={[styles.statKey, { color: s.color }]}>{s.key}</Text>
              </View>
              <Text style={styles.statNum}>{state.stats[s.key]}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Primary CTA in thumb zone */}
        <Pressable
          onPress={onGoToQuests}
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.primaryBtnText}>Mở bảng nhiệm vụ hôm nay</Text>
          <Ionicons name="arrow-forward" size={18} color="#04101C" />
        </Pressable>
      </ScrollView>
    </SystemBackdrop>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  eyebrow: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  rankLine: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  streakText: {
    color: COLORS.amber,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
  },
  heroCard: {
    backgroundColor: 'rgba(11, 19, 37, 0.88)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    padding: 20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelLabel: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 1.5,
  },
  levelNum: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 48,
    fontWeight: '900',
    lineHeight: 54,
  },
  metricsCol: {
    gap: 8,
    alignItems: 'flex-end',
  },
  metricRow: {
    alignItems: 'flex-end',
  },
  metricKey: {
    color: COLORS.textDim,
    fontSize: 11,
  },
  metricVal: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '800',
  },
  bossChip: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.11)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  bossChipDone: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: 'rgba(52, 211, 153, 0.45)',
  },
  bossLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bossTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  bossSub: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  statTile: {
    width: '47.5%',
    backgroundColor: 'rgba(11, 19, 37, 0.8)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.18)',
    padding: 16,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statKey: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  statNum: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 8,
  },
  statLabel: {
    color: COLORS.textDim,
    fontSize: 12,
    marginTop: 2,
  },
  primaryBtn: {
    marginTop: 20,
    height: 54,
    borderRadius: 14,
    backgroundColor: COLORS.cyan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#04101C',
    fontSize: 15,
    fontWeight: '800',
  },
});
