import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useHunterStore } from './src/state/useHunterStore.ts';
import { COLORS, MONO_FONT } from './src/theme/systemTheme.ts';
import { StatusScreen } from './src/screens/StatusScreen.tsx';
import { QuestsScreen } from './src/screens/QuestsScreen.tsx';
import { RoadmapScreen } from './src/screens/RoadmapScreen.tsx';
import { LogScreen } from './src/screens/LogScreen.tsx';
import { LevelUpModal } from './src/components/LevelUpModal.tsx';
import { AlarmRingModal } from './src/components/AlarmRingModal.tsx';

type TabKey = 'status' | 'quests' | 'roadmap' | 'log';

const TABS: Array<{ key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'status', label: 'STATUS', icon: 'shield-outline' },
  { key: 'quests', label: 'QUESTS', icon: 'checkbox-outline' },
  { key: 'roadmap', label: 'LV 1-100', icon: 'trending-up-outline' },
  { key: 'log', label: 'LOG', icon: 'terminal-outline' },
];

function MainApp() {
  const [tab, setTab] = useState<TabKey>('quests');
  const [alarmRinging, setAlarmRinging] = useState(false);
  const lastFiredDayRef = useRef<string | null>(null);
  const {
    state,
    loading,
    pendingLevelUp,
    activeTimer,
    startTimer,
    pauseTimer,
    clearTimer,
    getElapsedSec,
    dismissLevelUp,
    completeDaily,
    completeBoss,
    changeDifficulty,
    saveAlarm,
    setPcServerUrl,
    resetToday,
    resetAll,
  } = useHunterStore();

  useEffect(() => {
    const checkUrl = (url: string | null | undefined) => {
      if (url && /[?&]alarm=1\b/i.test(url)) {
        setAlarmRinging(true);
      }
    };
    Linking.getInitialURL().then(checkUrl).catch(() => {});
    const linkSub = Linking.addEventListener('url', ({ url }) => checkUrl(url));

    const notifSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const kind = response.notification.request.content.data?.kind;
      if (kind === 'wake_alarm') {
        setAlarmRinging(true);
      }
    });
    return () => {
      linkSub.remove();
      notifSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!state.alarm.enabled) return;
    const id = setInterval(() => {
      const now = new Date();
      const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
      if (
        lastFiredDayRef.current !== dayKey &&
        now.getHours() === state.alarm.wakeHour &&
        now.getMinutes() === state.alarm.wakeMinute
      ) {
        lastFiredDayRef.current = dayKey;
        setAlarmRinging(true);
      }
    }, 15_000);
    return () => clearInterval(id);
  }, [state.alarm.enabled, state.alarm.wakeHour, state.alarm.wakeMinute]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.cyan} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <View style={styles.body}>
        {tab === 'status' && <StatusScreen state={state} onGoToQuests={() => setTab('quests')} />}
        {tab === 'quests' && (
          <QuestsScreen
            state={state}
            activeTimer={activeTimer}
            getElapsedSec={getElapsedSec}
            onStartTimer={startTimer}
            onPauseTimer={pauseTimer}
            onClearTimer={clearTimer}
            onCompleteDaily={completeDaily}
            onCompleteBoss={completeBoss}
            onAdjustDifficulty={changeDifficulty}
            onSaveAlarm={saveAlarm}
            onTestAlarmNow={() => setAlarmRinging(true)}
            onTestAlarmIn5s={() => {
              setTimeout(() => setAlarmRinging(true), 5000);
            }}
          />
        )}
        {tab === 'roadmap' && <RoadmapScreen state={state} />}
        {tab === 'log' && (
          <LogScreen
            state={state}
            onSetPcServerUrl={setPcServerUrl}
            onResetToday={resetToday}
            onResetAll={resetAll}
          />
        )}
      </View>

      <SafeAreaView edges={['bottom']} style={styles.tabBarWrap}>
        <View style={styles.tabBar}>
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <Pressable key={item.key} onPress={() => setTab(item.key)} style={styles.tabBtn}>
                <Ionicons name={item.icon} size={20} color={active ? COLORS.cyan : COLORS.textDim} />
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>

      <LevelUpModal level={pendingLevelUp} onDismiss={dismissLevelUp} />
      <AlarmRingModal
        visible={alarmRinging}
        soundFile={state.alarm.soundFile}
        volume={state.alarm.volume}
        onSolved={() => {
          setAlarmRinging(false);
          if (!state.dailyDone.sleep) {
            completeDaily('sleep');
          }
        }}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#040712',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flex: 1,
  },
  tabBarWrap: {
    backgroundColor: 'rgba(9, 16, 34, 0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(56, 189, 248, 0.22)',
  },
  tabBar: {
    flexDirection: 'row',
    height: 58,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabLabel: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  tabLabelActive: {
    color: COLORS.cyan,
  },
});
