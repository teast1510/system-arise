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

function colorForKind(kind: LogEntry['kind']): string {
  if (kind === 'levelup') return COLORS.cyan;
  if (kind === 'boss') return '#FCA5A5';
  if (kind === 'quest') return COLORS.emerald;
  return COLORS.blue;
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
        <Text style={styles.title}>Nhật ký & Server ảnh</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Server lưu ảnh trên PC (tự fallback lưu máy)</Text>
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
              style={styles.saveBtn}
            >
              <Text style={styles.saveBtnText}>Lưu</Text>
            </Pressable>
          </View>

          <View style={styles.btnRow}>
            <Pressable onPress={onResetToday} style={styles.actionBtn}>
              <Text style={styles.actionText}>Reset hôm nay</Text>
            </Pressable>
            <Pressable onPress={confirmResetAll} style={[styles.actionBtn, styles.dangerBtn]}>
              <Text style={[styles.actionText, { color: '#FCA5A5' }]}>Reset Lv.1</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Lịch sử gần đây</Text>
          {state.logs.map((entry) => (
            <View key={entry.id} style={styles.logRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.logDate}>{entry.timestamp}</Text>
                <Text style={[styles.logMsg, { color: colorForKind(entry.kind) }]}>{entry.message}</Text>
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
  content: { padding: 20, paddingBottom: 36 },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 14,
  },
  card: {
    backgroundColor: 'rgba(11, 19, 37, 0.85)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.22)',
    padding: 16,
    marginBottom: 14,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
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
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(4, 7, 18, 0.7)',
    paddingHorizontal: 12,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 12,
  },
  saveBtn: {
    paddingHorizontal: 16,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#04101C',
    fontWeight: '800',
    fontSize: 13,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(16, 27, 51, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtn: {
    borderColor: COLORS.crimsonBorder,
    backgroundColor: COLORS.crimsonSoft,
  },
  actionText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(56, 189, 248, 0.12)',
  },
  logDate: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 10,
    marginBottom: 2,
  },
  logMsg: {
    fontSize: 13,
    lineHeight: 18,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 5, 14, 0.95)',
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
