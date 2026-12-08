import {
  BOSS_STAGES,
  TRACK_META,
  TRACK_ORDER,
  calculateQuestXp,
  xpForNextLevel,
} from '../data/progression.ts';
import type { StatKey, TrackId } from '../data/progression.ts';

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  kind: 'quest' | 'boss' | 'levelup' | 'system';
  durationSec?: number;
  photoUri?: string;
  uploadedToPc?: boolean;
}

export interface AlarmSettings {
  enabled: boolean;
  sleepHour: number;
  sleepMinute: number;
  wakeHour: number;
  wakeMinute: number;
  volume: number; // 0.1 to 1.0
  soundFile: string;
  localSoundUri?: string;
}

export interface CompletionProof {
  durationSec?: number;
  photoUri?: string;
  uploadedToPc?: boolean;
}

export interface HunterState {
  name: string;
  level: number;
  xp: number;
  stats: Record<StatKey, number>;
  streak: number;
  lastCompletedDate: string | null;
  activeDate: string;
  dailyDone: Record<TrackId, boolean>;
  dailyBonusClaimed: boolean;
  studySecondsToday: number;
  bossStagesDone: boolean[];
  bossCleared: boolean;
  titles: string[];
  difficultyOffset: Record<TrackId, number>;
  alarm: AlarmSettings;
  pcServerUrl: string;
  logs: LogEntry[];
}

export const DAILY_CLEAR_TARGET = 3;
export const DAILY_BONUS_XP = 35;
export const BOSS_CLEAR_BONUS_XP = 500;
export const DEFAULT_PC_SERVER_URL = 'http://192.168.2.53:4000';
const MAX_LEVEL = 100;
const MAX_LOGS = 40;

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function emptyDailyDone(): Record<TrackId, boolean> {
  return {
    analog: false,
    school: false,
    running: false,
    calisthenics: false,
    sleep: false,
    piano: false,
  };
}

function defaultOffsets(): Record<TrackId, number> {
  return {
    analog: 0,
    school: 0,
    running: 0,
    calisthenics: 0,
    sleep: 0,
    piano: 0,
  };
}

function daysBetween(fromYmd: string, toYmd: string): number {
  const from = Date.parse(`${fromYmd}T00:00:00Z`);
  const to = Date.parse(`${toYmd}T00:00:00Z`);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  return Math.round((to - from) / 86_400_000);
}

function appendLog(
  logs: LogEntry[],
  kind: LogEntry['kind'],
  message: string,
  timestamp: string,
  proof?: CompletionProof
): LogEntry[] {
  const entry: LogEntry = {
    id: `${timestamp}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp,
    message,
    kind,
    durationSec: proof?.durationSec,
    photoUri: proof?.photoUri,
    uploadedToPc: proof?.uploadedToPc,
  };
  return [entry, ...logs].slice(0, MAX_LOGS);
}

function applyXp(level: number, currentXp: number, gainedXp: number): { level: number; xp: number; leveledUpTo: number | null } {
  if (level >= MAX_LEVEL) {
    return { level: MAX_LEVEL, xp: 0, leveledUpTo: null };
  }
  let lv = level;
  let xp = currentXp + gainedXp;
  let leveledUpTo: number | null = null;

  while (lv < MAX_LEVEL) {
    const needed = xpForNextLevel(lv);
    if (xp < needed) break;
    xp -= needed;
    lv += 1;
    leveledUpTo = lv;
  }

  if (lv >= MAX_LEVEL) {
    lv = MAX_LEVEL;
    xp = 0;
  }
  return { level: lv, xp, leveledUpTo };
}

export function createInitialState(today: string): HunterState {
  return {
    name: 'PLAYER 01',
    level: 1,
    xp: 0,
    stats: { INT: 10, AGI: 10, STR: 10, SEN: 10 },
    streak: 0,
    lastCompletedDate: null,
    activeDate: today,
    dailyDone: emptyDailyDone(),
    dailyBonusClaimed: false,
    studySecondsToday: 0,
    bossStagesDone: BOSS_STAGES.map(() => false),
    bossCleared: false,
    titles: ['AWAKENED'],
    difficultyOffset: defaultOffsets(),
    alarm: {
      enabled: false,
      sleepHour: 22,
      sleepMinute: 0,
      wakeHour: 6,
      wakeMinute: 0,
      volume: 0.8,
      soundFile: 'system_alarm_default.wav',
    },
    pcServerUrl: DEFAULT_PC_SERVER_URL,
    logs: [
      {
        id: `init-${today}`,
        timestamp: today,
        kind: 'system',
        message: '[SYSTEM] Sẵn sàng. KPI: OTA 2 Tầng (Hạn 17/12) + 5–6h học/ngày.',
      },
    ],
  };
}

export function syncDate(state: HunterState, today: string): HunterState {
  if (state.activeDate === today) return state;

  let nextStreak = state.streak;
  if (state.lastCompletedDate) {
    const gap = daysBetween(state.lastCompletedDate, today);
    if (gap > 1) {
      nextStreak = 0;
    }
  } else {
    nextStreak = 0;
  }

  return {
    ...state,
    activeDate: today,
    streak: nextStreak,
    dailyDone: emptyDailyDone(),
    dailyBonusClaimed: false,
    studySecondsToday: 0,
    logs: appendLog(state.logs, 'system', `[SYSTEM] Ngày mới ${today}. Chọn nhiệm vụ để bắt đầu.`, today),
  };
}

export function completeDailyQuest(
  rawState: HunterState,
  track: TrackId,
  today: string,
  proof: CompletionProof = {}
): { state: HunterState; xpGained: number; leveledUpTo: number | null; dailyCleared: boolean } {
  const synced = syncDate(rawState, today);
  if (synced.dailyDone[track]) {
    return { state: synced, xpGained: 0, leveledUpTo: null, dailyCleared: false };
  }

  const meta = TRACK_META[track];
  const offset = synced.difficultyOffset[track] ?? 0;
  const questXp = calculateQuestXp(meta.baseXp, offset);
  const nextDailyDone = { ...synced.dailyDone, [track]: true };
  const doneCount = TRACK_ORDER.filter((t) => nextDailyDone[t]).length;
  const dailyCleared = doneCount >= DAILY_CLEAR_TARGET && !synced.dailyBonusClaimed;

  const totalXpGain = questXp + (dailyCleared ? DAILY_BONUS_XP : 0);
  const { level, xp, leveledUpTo } = applyXp(synced.level, synced.xp, totalXpGain);

  let nextStreak = synced.streak;
  let lastCompletedDate = synced.lastCompletedDate;
  if (dailyCleared) {
    const isConsecutive = lastCompletedDate !== null && daysBetween(lastCompletedDate, today) === 1;
    nextStreak = isConsecutive ? synced.streak + 1 : 1;
    lastCompletedDate = today;
  }

  const isStudyTrack = track === 'analog' || track === 'school';
  const addedStudySec = isStudyTrack ? Math.max(0, Math.floor(proof.durationSec ?? 0)) : 0;

  const durText = proof.durationSec ? ` • ${formatDuration(proof.durationSec)}` : '';
  const photoText = proof.photoUri
    ? proof.uploadedToPc
      ? ' • Ảnh đã lưu PC'
      : ' • Ảnh lưu máy'
    : '';

  let logs = appendLog(
    synced.logs,
    'quest',
    `${meta.shortName}: +${questXp} XP, +1 ${meta.stat}${durText}${photoText}`,
    today,
    proof
  );
  if (dailyCleared) {
    logs = appendLog(
      logs,
      'system',
      `[DAILY CLEAR] Đạt ${DAILY_CLEAR_TARGET}+ nhiệm vụ! +${DAILY_BONUS_XP} XP (Chuỗi ${nextStreak} ngày)`,
      today
    );
  }
  if (leveledUpTo !== null) {
    logs = appendLog(logs, 'levelup', `[LEVEL UP!] Đạt Cấp ${leveledUpTo}!`, today);
  }

  return {
    state: {
      ...synced,
      level,
      xp,
      stats: { ...synced.stats, [meta.stat]: synced.stats[meta.stat] + 1 },
      streak: nextStreak,
      lastCompletedDate,
      dailyDone: nextDailyDone,
      dailyBonusClaimed: synced.dailyBonusClaimed || dailyCleared,
      studySecondsToday: synced.studySecondsToday + addedStudySec,
      logs,
    },
    xpGained: questXp,
    leveledUpTo,
    dailyCleared,
  };
}

export function completeBossStage(
  rawState: HunterState,
  stageIndex: number,
  today: string,
  proof: CompletionProof = {}
): { state: HunterState; leveledUpTo: number | null; bossClearedNow: boolean } {
  const synced = syncDate(rawState, today);
  const stage = BOSS_STAGES[stageIndex];
  if (!stage || synced.bossStagesDone[stageIndex]) {
    return { state: synced, leveledUpTo: null, bossClearedNow: false };
  }

  const nextBossDone = synced.bossStagesDone.map((done, i) => (i === stageIndex ? true : done));
  const bossClearedNow = !synced.bossCleared && nextBossDone.every(Boolean);
  const totalXpGain = stage.xp + (bossClearedNow ? BOSS_CLEAR_BONUS_XP : 0);
  const { level, xp, leveledUpTo } = applyXp(synced.level, synced.xp, totalXpGain);

  const durText = proof.durationSec ? ` • ${formatDuration(proof.durationSec)}` : '';
  const photoText = proof.photoUri
    ? proof.uploadedToPc
      ? ' • Ảnh đã lưu PC'
      : ' • Ảnh lưu máy'
    : '';
  const addedStudySec = Math.max(0, Math.floor(proof.durationSec ?? 0));

  let logs = appendLog(
    synced.logs,
    'boss',
    `[BOSS OTA] Chặng ${stageIndex + 1}/9: ${stage.title} (+${stage.xp} XP, +3 INT)${durText}${photoText}`,
    today,
    proof
  );
  if (bossClearedNow) {
    logs = appendLog(
      logs,
      'boss',
      `[DUNGEON CLEARED] Hoàn thành OTA 2 Tầng! +${BOSS_CLEAR_BONUS_XP} XP & [OTA ARCHITECT]`,
      today
    );
  }
  if (leveledUpTo !== null) {
    logs = appendLog(logs, 'levelup', `[LEVEL UP!] Đạt Cấp ${leveledUpTo}!`, today);
  }

  const nextTitles =
    bossClearedNow && !synced.titles.includes('OTA ARCHITECT')
      ? [...synced.titles, 'OTA ARCHITECT']
      : synced.titles;

  return {
    state: {
      ...synced,
      level,
      xp,
      stats: { ...synced.stats, INT: synced.stats.INT + 3 },
      studySecondsToday: synced.studySecondsToday + addedStudySec,
      bossStagesDone: nextBossDone,
      bossCleared: synced.bossCleared || bossClearedNow,
      titles: nextTitles,
      logs,
    },
    leveledUpTo,
    bossClearedNow,
  };
}

export function adjustDifficulty(state: HunterState, track: TrackId, delta: -1 | 1): HunterState {
  const next = Math.max(-2, Math.min(2, (state.difficultyOffset[track] ?? 0) + delta));
  return {
    ...state,
    difficultyOffset: {
      ...state.difficultyOffset,
      [track]: next,
    },
  };
}

export function updateAlarmSettings(state: HunterState, patch: Partial<AlarmSettings>): HunterState {
  return {
    ...state,
    alarm: {
      ...state.alarm,
      ...patch,
    },
  };
}

export function parseSavedState(raw: string | null, today: string): HunterState {
  const fallback = createInitialState(today);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<HunterState>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.level !== 'number' ||
      !Number.isFinite(parsed.level) ||
      typeof parsed.xp !== 'number' ||
      !Number.isFinite(parsed.xp) ||
      typeof parsed.stats !== 'object' ||
      parsed.stats === null
    ) {
      return fallback;
    }

    const merged: HunterState = {
      ...fallback,
      ...parsed,
      level: Math.max(1, Math.min(MAX_LEVEL, Math.floor(parsed.level))),
      xp: Math.max(0, Math.floor(parsed.xp)),
      studySecondsToday:
        typeof parsed.studySecondsToday === 'number' && Number.isFinite(parsed.studySecondsToday)
          ? Math.max(0, Math.floor(parsed.studySecondsToday))
          : 0,
      stats: { ...fallback.stats, ...parsed.stats },
      dailyDone: { ...fallback.dailyDone, ...(parsed.dailyDone ?? {}) },
      difficultyOffset: { ...fallback.difficultyOffset, ...(parsed.difficultyOffset ?? {}) },
      alarm: { ...fallback.alarm, ...(parsed.alarm ?? {}) },
      pcServerUrl:
        typeof parsed.pcServerUrl === 'string' && parsed.pcServerUrl.trim().length > 0
          ? parsed.pcServerUrl.trim()
          : fallback.pcServerUrl,
      bossStagesDone:
        Array.isArray(parsed.bossStagesDone) && parsed.bossStagesDone.length === BOSS_STAGES.length
          ? parsed.bossStagesDone.map(Boolean)
          : fallback.bossStagesDone,
      titles: Array.isArray(parsed.titles) ? parsed.titles : fallback.titles,
      logs: Array.isArray(parsed.logs) ? parsed.logs.slice(0, MAX_LOGS) : fallback.logs,
    };
    return syncDate(merged, today);
  } catch {
    return fallback;
  }
}
