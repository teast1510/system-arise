import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BOSS_DEADLINE,
  BOSS_STAGES,
  TRACK_ORDER,
  getHunterRank,
  xpForNextLevel,
} from '../data/progression.ts';
import { DAILY_CLEAR_TARGET, type HunterState } from '../state/hunterLogic.ts';
import { COLORS, MONO_FONT, sharedStyles } from '../theme/systemTheme.ts';
import { SystemBackdrop } from '../components/SystemBackdrop.tsx';
import { XpBar } from '../components/XpBar.tsx';

interface StatusScreenProps {
  state: HunterState;
  onGoToQuests: () => void;
}

const STAT_LIST: Array<{
  key: 'INT' | 'AGI' | 'STR' | 'SEN';
  label: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { key: 'INT', label: 'Trí tuệ', desc: 'Analog IC & Trường', icon: 'hardware-chip-outline' },
  { key: 'AGI', label: 'Tốc độ', desc: 'Chạy bộ', icon: 'walk-outline' },
  { key: 'STR', label: 'Sức mạnh', desc: 'Calisthenics', icon: 'barbell-outline' },
  { key: 'SEN', label: 'Kỷ luật', desc: 'Giấc ngủ & Piano', icon: 'alarm-outline' },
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
  const bossPct = Math.round((bossDoneCount / BOSS_STAGES.length) * 100);
  const studyHours = (state.studySecondsToday / 3600).toFixed(1);
  const daysLeft = getDaysRemaining();
  const maxStat = Math.max(20, ...Object.values(state.stats));

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Clean iOS Large Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateCaption}>{state.activeDate}</Text>
            <Text style={styles.screenTitle}>Hồ sơ Thợ Săn</Text>
          </View>
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={14} color={COLORS.amber} />
            <Text style={styles.streakText}>{state.streak}</Text>
          </View>
        </View>

        {/* Signature Hero Card */}
        <View style={[styles.heroCard, sharedStyles.cardShadow]}>
          <View style={styles.heroAccentBar} />
          <View style={styles.heroRow}>
            <View>
              <View style={styles.rankPill}>
                <View style={[styles.rankDot, { backgroundColor: rank.color }]} />
                <Text style={styles.rankPillText}>
                  {rank.rank}-RANK • {rank.title}
                </Text>
              </View>
              <View style={styles.levelLine}>
                <Text style={styles.levelPrefix}>LV.</Text>
                <Text style={styles.levelNumber}>{state.level}</Text>
              </View>
            </View>
            <View style={styles.rankEmblem}>
              <Text style={[styles.rankLetter, { color: rank.color }]}>
                {rank.rank.length > 2 ? 'SM' : rank.rank}
              </Text>
            </View>
          </View>

          <XpBar currentXp={state.xp} neededXp={neededXp} level={state.level} />

          <View style={styles.divider} />

          <View style={styles.kpiStrip}>
            <View style={styles.kpiCell}>
              <Text style={styles.kpiValue}>
                {dailyDoneCount}/{DAILY_CLEAR_TARGET}
              </Text>
              <Text style={styles.kpiLabel}>Nhiệm vụ</Text>
            </View>
            <View style={styles.kpiSep} />
            <View style={styles.kpiCell}>
              <Text style={styles.kpiValue}>{studyHours}h</Text>
              <Text style={styles.kpiLabel}>Học / 5.5h</Text>
            </View>
            <View style={styles.kpiSep} />
            <View style={styles.kpiCell}>
              <Text style={styles.kpiValue}>{bossDoneCount}/9</Text>
              <Text style={styles.kpiLabel}>OTA Boss</Text>
            </View>
          </View>
        </View>

        {/* Urgent Boss KPI Banner */}
        <Pressable
          onPress={onGoToQuests}
          style={({ pressed }) => [
            styles.bossCard,
            state.bossCleared && styles.bossCardDone,
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.bossTop}>
            <View style={styles.bossTagRow}>
              <Ionicons
                name={state.bossCleared ? 'checkmark-circle' : 'alert-circle'}
                size={16}
                color={state.bossCleared ? COLORS.emerald : COLORS.crimson}
              />
              <Text style={[styles.bossTag, state.bossCleared && { color: COLORS.emerald }]}>
                {state.bossCleared ? 'ĐÃ HOÀN THÀNH KPI' : `KPI KHẨN • CÒN ${daysLeft} NGÀY`}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textDim} />
          </View>

          <Text style={styles.bossTitle}>OTA 2 Tầng (GPDK045) — Hạn 17/12</Text>

          <View style={styles.bossBarRow}>
            <View style={styles.bossTrack}>
              <View
                style={[
                  styles.bossFill,
                  {
                    width: `${bossPct}%`,
                    backgroundColor: state.bossCleared ? COLORS.emerald : COLORS.crimson,
                  },
                ]}
              />
            </View>
            <Text style={styles.bossPct}>{bossPct}%</Text>
          </View>
        </Pressable>

        {/* Grouped iOS Inset List for Attributes */}
        <Text style={styles.sectionTitle}>Chỉ số năng lực</Text>
        <View style={styles.groupCard}>
          {STAT_LIST.map((s, idx) => {
            const val = state.stats[s.key];
            const barPct = Math.min(100, Math.round((val / maxStat) * 100));
            return (
              <View key={s.key} style={[styles.statRow, idx > 0 && styles.rowBorder]}>
                <View style={styles.statIconWrap}>
                  <Ionicons name={s.icon} size={18} color={COLORS.accent} />
                </View>
                <View style={styles.statInfo}>
                  <View style={styles.statLabelRow}>
                    <Text style={styles.statName}>{s.label}</Text>
                    <Text style={styles.statCode}>{s.key}</Text>
                  </View>
                  <View style={styles.miniTrack}>
                    <View style={[styles.miniFill, { width: `${barPct}%` }]} />
                  </View>
                </View>
                <Text style={styles.statVal}>{val}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SystemBackdrop>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  dateCaption: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 12,
    marginBottom: 2,
  },
  screenTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  streakText: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    padding: 20,
    overflow: 'hidden',
  },
  heroAccentBar: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 2,
    backgroundColor: COLORS.accent,
    opacity: 0.75,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  rankDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  rankPillText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  levelLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  levelPrefix: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '700',
  },
  levelNumber: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: -1,
  },
  rankEmblem: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankLetter: {
    fontFamily: MONO_FONT,
    fontSize: 24,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.hairline,
    marginVertical: 16,
  },
  kpiStrip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  kpiCell: {
    flex: 1,
    alignItems: 'center',
  },
  kpiSep: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.hairline,
  },
  kpiValue: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 17,
    fontWeight: '800',
  },
  kpiLabel: {
    color: COLORS.textDim,
    fontSize: 11,
    marginTop: 2,
  },
  bossCard: {
    marginTop: 16,
    backgroundColor: COLORS.crimsonSurface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.crimsonBorder,
    padding: 16,
  },
  bossCardDone: {
    backgroundColor: 'rgba(50, 213, 131, 0.08)',
    borderColor: 'rgba(50, 213, 131, 0.3)',
  },
  bossTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  bossTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bossTag: {
    color: COLORS.crimson,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bossTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  bossBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  bossTrack: {
    flex: 1,
    height: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  bossFill: {
    height: '100%',
    borderRadius: 99,
  },
  bossPct: {
    color: COLORS.textSecondary,
    fontFamily: MONO_FONT,
    fontSize: 12,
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
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  statName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  statCode: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  miniTrack: {
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: COLORS.accent,
  },
  statVal: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '800',
    minWidth: 32,
    textAlign: 'right',
  },
});
