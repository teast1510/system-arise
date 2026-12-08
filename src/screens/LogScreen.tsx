import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { HunterState, LogEntry } from '../state/hunterLogic.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';
import { SystemBackdrop } from '../components/SystemBackdrop.tsx';

interface LogScreenProps {
  state: HunterState;
  onSetPcServerUrl: (url: string) => void;
  onResetToday: () => void;
  onResetAll: () => void;
}

function accentForKind(kind: LogEntry['kind']): string {
  if (kind === 'levelup') return COLORS.blue;
  if (kind === 'boss') return COLORS.crimson;
  if (kind === 'quest') return COLORS.emerald;
  return COLORS.textSecondary;
}

export function LogScreen({ state, onSetPcServerUrl, onResetToday, onResetAll }: LogScreenProps) {
  const [urlInput, setUrlInput] = useState(state.pcServerUrl);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const confirmResetAll = () => {
    Alert.alert('Reset về Level 1?', 'Toàn bộ tiến độ và nhật ký sẽ bị xóa.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: onResetAll },
    ]);
  };

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.caption}>Ảnh xác nhận & cấu hình</Text>
        <Text style={styles.screenTitle}>Nhật ký</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Server gửi ảnh về PC (tùy chọn)</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder="http://192.168.2.53:4000"
              placeholderTextColor={COLORS.textDim}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
            <Pressable
              onPress={() => {
                onSetPcServerUrl(urlInput);
                Alert.alert('Đã lưu', 'Địa chỉ server ảnh PC đã được cập nhật.');
              }}
              style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.saveBtnText}>Lưu</Text>
            </Pressable>
          </View>

          <View style={styles.btnRow}>
            <Pressable onPress={onResetToday} style={styles.actionBtn}>
              <Text style={styles.actionText}>Reset hôm nay</Text>
            </Pressable>
            <Pressable onPress={confirmResetAll} style={[styles.actionBtn, styles.dangerBtn]}>
              <Text style={[styles.actionText, { color: COLORS.crimson }]}>Reset Lv.1</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Hoạt động gần đây</Text>
        <View style={styles.groupCard}>
          {state.logs.map((entry, idx) => (
            <View key={entry.id} style={[styles.logRow, idx > 0 && styles.rowBorder]}>
              <View style={[styles.dot, { backgroundColor: accentForKind(entry.kind) }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.logDate}>{entry.timestamp}</Text>
                <Text style={styles.logMsg}>{entry.message}</Text>
              </View>
              {entry.photoUri && (
                <Pressable onPress={() => setPreviewUri(entry.photoUri!)}>
                  <Image source={{ uri: entry.photoUri }} style={styles.thumb} />
                </Pressable>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={previewUri !== null} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
        <View style={styles.previewBackdrop}>
          <Pressable onPress={() => setPreviewUri(null)} style={styles.previewClose} hitSlop={12}>
            <Ionicons name="close" size={26} color={COLORS.text} />
          </Pressable>
          {previewUri && (
            <Image source={{ uri: previewUri }} style={styles.previewImg} resizeMode="contain" />
          )}
        </View>
      </Modal>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    padding: 16,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 12,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 12,
  },
  saveBtn: {
    paddingHorizontal: 18,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtn: {
    backgroundColor: COLORS.crimsonSoft,
  },
  actionText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 22,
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
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  logDate: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 10,
    marginBottom: 2,
  },
  logMsg: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 19,
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 5, 10, 0.96)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  previewClose: {
    position: 'absolute',
    top: 56,
    right: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImg: {
    width: '100%',
    height: '80%',
  },
});
