import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import type { TrackId } from '../data/progression.ts';
import {
  adjustDifficulty,
  completeBossStage,
  completeDailyQuest,
  createInitialState,
  getTodayKey,
  parseSavedState,
  syncDate,
  updateAlarmSettings,
} from './hunterLogic.ts';
import type { AlarmSettings, CompletionProof, HunterState } from './hunterLogic.ts';
import { syncDailyAlarms } from '../services/alarmAndProof.ts';

const STORAGE_KEY = '@system_arise_hunter_v2';

export interface ActiveTimer {
  track: TrackId;
  startedAt: number | null;
  accumulatedSec: number;
}

export function useHunterStore() {
  const [state, setState] = useState<HunterState>(() => createInitialState(getTodayKey()));
  const [loading, setLoading] = useState(true);
  const [pendingLevelUp, setPendingLevelUp] = useState<number | null>(null);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!mounted) return;
        setState(parseSavedState(raw, getTodayKey()));
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((next: HunterState) => {
    setState(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  // Auto-sync date across midnight when app returns to foreground or stays open
  useEffect(() => {
    const checkRollover = () => {
      const today = getTodayKey();
      setState((prev) => {
        if (prev.activeDate === today) return prev;
        const next = syncDate(prev, today);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    };

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') checkRollover();
    });
    const timer = setInterval(checkRollover, 30_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  const startTimer = useCallback((track: TrackId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setActiveTimer((prev) => {
      if (prev && prev.track === track) {
        return prev.startedAt ? prev : { ...prev, startedAt: Date.now() };
      }
      return { track, startedAt: Date.now(), accumulatedSec: 0 };
    });
  }, []);

  const pauseTimer = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setActiveTimer((prev) => {
      if (!prev || !prev.startedAt) return prev;
      const elapsed = Math.floor((Date.now() - prev.startedAt) / 1000);
      return { ...prev, startedAt: null, accumulatedSec: prev.accumulatedSec + elapsed };
    });
  }, []);

  const clearTimer = useCallback(() => {
    setActiveTimer(null);
  }, []);

  const getElapsedSec = useCallback(
    (track: TrackId): number => {
      if (!activeTimer || activeTimer.track !== track) return 0;
      if (!activeTimer.startedAt) return activeTimer.accumulatedSec;
      return activeTimer.accumulatedSec + Math.floor((Date.now() - activeTimer.startedAt) / 1000);
    },
    [activeTimer]
  );

  const completeDaily = useCallback(
    (track: TrackId, proof: CompletionProof = {}) => {
      const durationSec = proof.durationSec ?? getElapsedSec(track);
      const result = completeDailyQuest(state, track, getTodayKey(), { ...proof, durationSec });
      if (result.state === state) return;
      persist(result.state);
      if (activeTimer?.track === track) setActiveTimer(null);

      if (result.leveledUpTo !== null) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setPendingLevelUp(result.leveledUpTo);
      } else if (result.dailyCleared) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    },
    [state, persist, activeTimer, getElapsedSec]
  );

  const completeBoss = useCallback(
    (stageIndex: number, proof: CompletionProof = {}) => {
      const result = completeBossStage(state, stageIndex, getTodayKey(), proof);
      if (result.state === state) return;
      persist(result.state);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (result.leveledUpTo !== null) {
        setPendingLevelUp(result.leveledUpTo);
      }
    },
    [state, persist]
  );

  const changeDifficulty = useCallback(
    (track: TrackId, delta: -1 | 1) => {
      Haptics.selectionAsync().catch(() => {});
      persist(adjustDifficulty(state, track, delta));
    },
    [state, persist]
  );

  const saveAlarm = useCallback(
    async (patch: Partial<AlarmSettings>) => {
      const next = updateAlarmSettings(state, patch);
      persist(next);
      return syncDailyAlarms(next.alarm);
    },
    [state, persist]
  );

  const setPcServerUrl = useCallback(
    (url: string) => {
      persist({ ...state, pcServerUrl: url.trim() });
    },
    [state, persist]
  );

  const resetToday = useCallback(() => {
    const today = getTodayKey();
    setActiveTimer(null);
    persist({
      ...state,
      activeDate: today,
      studySecondsToday: 0,
      dailyDone: {
        analog: false,
        school: false,
        running: false,
        calisthenics: false,
        sleep: false,
        piano: false,
      },
      dailyBonusClaimed: false,
    });
  }, [state, persist]);

  const resetAll = useCallback(() => {
    setActiveTimer(null);
    persist(createInitialState(getTodayKey()));
  }, [persist]);

  const dismissLevelUp = useCallback(() => {
    setPendingLevelUp(null);
  }, []);

  return {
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
  };
}
