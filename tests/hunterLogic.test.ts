import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_CLEAR_TARGET,
  completeBossStage,
  completeDailyQuest,
  createInitialState,
  parseSavedState,
  syncDate,
  updateAlarmSettings,
} from '../src/state/hunterLogic.ts';

test('completing 3 quests triggers Daily Clear Bonus, tracks study hours, and scales XP strictly by level tier', () => {
  let state = createInitialState('2026-12-08');
  const r1 = completeDailyQuest(state, 'analog', '2026-12-08', { durationSec: 3600, photoUri: 'file:///proof1.jpg', uploadedToPc: true });
  state = r1.state;
  assert.equal(r1.xpGained, 45);
  assert.equal(state.studySecondsToday, 3600);
  assert.equal(r1.dailyCleared, false);

  // Higher level (Lv 25 -> Tier 2) earns strictly more XP for the same track
  const higherLvState = { ...createInitialState('2026-12-08'), level: 25 };
  const rHigh = completeDailyQuest(higherLvState, 'analog', '2026-12-08');
  assert.ok(rHigh.xpGained > r1.xpGained, `Lv 25 XP (${rHigh.xpGained}) must exceed Lv 1 XP (${r1.xpGained})`);

  state = completeDailyQuest(state, 'school', '2026-12-08', { durationSec: 5400 }).state;
  assert.equal(state.studySecondsToday, 9000);

  const r3 = completeDailyQuest(state, 'running', '2026-12-08', { durationSec: 600 });
  state = r3.state;
  assert.equal(DAILY_CLEAR_TARGET, 3);
  assert.equal(r3.dailyCleared, true);
  assert.equal(state.streak, 1);
  assert.ok(state.level >= 2);
});

test('double-completing a daily quest or boss stage is idempotent', () => {
  let state = createInitialState('2026-12-08');
  state = completeDailyQuest(state, 'sleep', '2026-12-08').state;
  const xp1 = state.xp;
  state = completeDailyQuest(state, 'sleep', '2026-12-08').state;
  assert.equal(state.xp, xp1);

  state = completeBossStage(state, 0, '2026-12-08').state;
  const lv1 = state.level;
  state = completeBossStage(state, 0, '2026-12-08').state;
  assert.equal(state.level, lv1);
});

test('completing all 9 Boss Stages handles multi-level-up, unlocks [OTA ARCHITECT], and caps at Lv 100', () => {
  let state = createInitialState('2026-12-08');
  let clearedNow = false;
  for (let i = 0; i < 9; i++) {
    const res = completeBossStage(state, i, '2026-12-08');
    state = res.state;
    if (i === 8) clearedNow = res.bossClearedNow;
  }
  assert.equal(clearedNow, true);
  assert.ok(state.titles.includes('OTA ARCHITECT'));

  const maxed = { ...createInitialState('2026-12-08'), level: 100, xp: 0 };
  const afterMax = completeBossStage(maxed, 0, '2026-12-08').state;
  assert.equal(afterMax.level, 100);
  assert.equal(afterMax.xp, 0);
});

test('syncDate resets daily quests and studySecondsToday while preserving consecutive streak', () => {
  let state = createInitialState('2026-12-08');
  state = completeDailyQuest(state, 'analog', '2026-12-08', { durationSec: 1800 }).state;
  state = completeDailyQuest(state, 'school', '2026-12-08', { durationSec: 1800 }).state;
  state = completeDailyQuest(state, 'sleep', '2026-12-08').state;
  assert.equal(state.streak, 1);

  const nextDay = syncDate(state, '2026-12-09');
  assert.equal(nextDay.studySecondsToday, 0);
  assert.equal(nextDay.dailyDone.analog, false);
  assert.equal(nextDay.streak, 1);

  const afterGap = syncDate(nextDay, '2026-12-11');
  assert.equal(afterGap.streak, 0);
});

test('updateAlarmSettings updates sleep/wake schedule cleanly', () => {
  const s = createInitialState('2026-12-08');
  const next = updateAlarmSettings(s, { enabled: true, sleepHour: 22, sleepMinute: 0, wakeHour: 5, wakeMinute: 45 });
  assert.equal(next.alarm.enabled, true);
  assert.equal(next.alarm.wakeHour, 5);
  assert.equal(next.alarm.wakeMinute, 45);
});

test('parseSavedState safely migrates or falls back on invalid JSON', () => {
  assert.equal(parseSavedState(null, '2026-12-08').level, 1);
  assert.equal(parseSavedState('{broken', '2026-12-08').level, 1);
});
