import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { getHunterRank } from '../data/progression.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';
import { SystemCard } from './SystemCard.tsx';

interface LevelUpModalProps {
  level: number | null;
  onDismiss: () => void;
}

export function LevelUpModal({ level, onDismiss }: LevelUpModalProps) {
  if (level === null) return null;
  const rank = getHunterRank(level);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <SystemCard style={styles.modalCard}>
          <Text style={styles.sysTag}>[ SYSTEM NOTIFICATION ]</Text>
          <Text style={styles.headline}>LEVEL UP!</Text>
          <Text style={styles.levelNum}>LV. {level}</Text>
          <Text style={[styles.rankBadge, { color: rank.color }]}>
            {rank.rank}-RANK • {rank.title}
          </Text>
          <Text style={styles.desc}>
            Giới hạn của bạn vừa được mở rộng. Nhiệm vụ mới sẽ tăng độ khó phù hợp theo cấp độ hiện tại.
          </Text>
          <Pressable onPress={onDismiss} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.8 }]}>
            <Text style={styles.btnText}>TIẾP TỤC CHINH PHỤC</Text>
          </Pressable>
        </SystemCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 6, 15, 0.84)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    paddingVertical: 28,
  },
  sysTag: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
  },
  headline: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 3,
  },
  levelNum: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 48,
    fontWeight: '900',
    marginVertical: 8,
  },
  rankBadge: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 14,
  },
  desc: {
    color: COLORS.textMuted,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 20,
  },
  btn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
  },
  btnText: {
    color: '#04101C',
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
