import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  TIER_LABELS,
  TRACK_META,
  TRACK_ORDER,
  calculateTierXp,
  getRoadmapByTrack,
  getTierForLevel,
  type TrackId,
} from '../data/progression.ts';
import type { HunterState } from '../state/hunterLogic.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';
import { SystemBackdrop } from '../components/SystemBackdrop.tsx';

interface RoadmapScreenProps {
  state: HunterState;
}

export function RoadmapScreen({ state }: RoadmapScreenProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('analog');
  const meta = TRACK_META[selectedTrack];
  const currentTier = getTierForLevel(state.level);
  const milestones = getRoadmapByTrack(selectedTrack);

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.caption}>Tự động mở khóa theo cấp độ</Text>
        <Text style={styles.screenTitle}>Lộ trình Lv. 1–100</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          {TRACK_ORDER.map((track) => {
            const item = TRACK_META[track];
            const active = track === selectedTrack;
            return (
              <Pressable
                key={track}
                onPress={() => setSelectedTrack(track)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Ionicons
                  name={item.icon}
                  size={15}
                  color={active ? '#FFFFFF' : COLORS.textMuted}
                />
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{item.shortName}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.groupCard}>
          {milestones.map((m, idx) => {
            const isCurrent = m.tier === currentTier;
            const isPast = m.tier < currentTier;
            const tierXp = calculateTierXp(meta.baseXp, m.tier);
            return (
              <View
                key={m.tier}
                style={[
                  styles.tierRow,
                  idx > 0 && styles.rowBorder,
                  isCurrent && styles.currentRow,
                ]}
              >
                <View style={styles.tierTop}>
                  <View style={styles.tierLeft}>
                    <Text style={[styles.levelRange, isCurrent && { color: COLORS.blue }]}>
                      {m.levelRange} • {TIER_LABELS[m.tier].split('• ')[1]}
                    </Text>
                    {isCurrent && <Text style={styles.nowPill}>Hiện tại</Text>}
                    {isPast && <Ionicons name="checkmark-circle" size={14} color={COLORS.emerald} />}
                  </View>
                  <Text style={styles.tierXp}>+{tierXp} XP</Text>
                </View>
                <Text style={[styles.tierTitle, isPast && { color: COLORS.textMuted }]}>{m.title}</Text>
                <Text style={styles.tierTarget}>{m.target}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SystemBackdrop>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  caption: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 2,
  },
  screenTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  pillsRow: {
    gap: 8,
    paddingBottom: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  pillActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  pillText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  tierRow: {
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  currentRow: {
    backgroundColor: 'rgba(79, 140, 255, 0.08)',
  },
  tierTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  tierLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  levelRange: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  nowPill: {
    color: COLORS.blue,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
    backgroundColor: COLORS.accentSoft,
  },
  tierXp: {
    color: COLORS.textSecondary,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  tierTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  tierTarget: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 3,
  },
});
