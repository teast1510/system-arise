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

const TABS: Array<{
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}> = [
  { key: 'status', label: 'Hồ sơ', icon: 'person-outline', activeIcon: 'person' },
  { key: 'quests', label: 'Nhiệm vụ', icon: 'checkmark-circle-outline', activeIcon: 'checkmark-circle' },
  { key: 'roadmap', label: 'Lộ trình', icon: 'map-outline', activeIcon: 'map' },
  { key: 'log', label: 'Nhật ký', icon: 'time-outline', activeIcon: 'time' },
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
                <Ionicons
                  name={active ? item.activeIcon : item.icon}
                  size={22}
                  color={active ? COLORS.accent : COLORS.textDim}
                />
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
    backgroundColor: COLORS.bg,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flex: 1,
  },
  tabBarWrap: {
    backgroundColor: '#0C0F18',
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  tabBar: {
    flexDirection: 'row',
    height: 60,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    color: COLORS.textDim,
    fontSize: 10,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
});
