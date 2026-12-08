import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_DEADLINE,
  BOSS_STAGES,
  TRACK_META,
  calculateQuestXp,
  getDailyQuestsForLevel,
  getHunterRank,
  getRoadmapByTrack,
  getTierForLevel,
  xpForNextLevel,
} from '../src/data/progression.ts';

test('xpForNextLevel starts at 100 and increases monotonically from Lv 1 to 100', () => {
  assert.equal(xpForNextLevel(1), 100);
  let prev = xpForNextLevel(1);
  for (let lv = 2; lv <= 100; lv++) {
    const cur = xpForNextLevel(lv);
    assert.ok(Number.isFinite(cur));
    assert.ok(cur > prev);
    prev = cur;
  }
});

test('calculateQuestXp scales strictly upward with difficulty offset -2..+2', () => {
  const xpValues = [-2, -1, 0, 1, 2].map((offset) => calculateQuestXp(40, offset));
  for (let i = 1; i < xpValues.length; i++) {
    assert.ok(xpValues[i] > xpValues[i - 1], `Expected ${xpValues[i]} > ${xpValues[i - 1]}`);
  }
  assert.equal(calculateQuestXp(40, 0), 40);
});

test('getHunterRank maps Lv 1 to E-Rank and Lv 100 to SHADOW MONARCH', () => {
  assert.equal(getHunterRank(1).rank, 'E');
  assert.equal(getHunterRank(100).rank, 'SHADOW MONARCH');
});

test('getTierForLevel clamps safely across Lv 1..100 with offsets -2..+2', () => {
  assert.equal(getTierForLevel(1, -2), 0);
  assert.equal(getTierForLevel(100, +2), 9);
});

test('every level 1..100 produces 6 valid quests (including school, sleep alarm, optional piano) with difficulty-scaled XP', () => {
  for (let lv = 1; lv <= 100; lv += 9) {
    const easy = getDailyQuestsForLevel(lv, { analog: -2, school: -2, running: -2, calisthenics: -2, sleep: -2, piano: -2 });
    const hard = getDailyQuestsForLevel(lv, { analog: 2, school: 2, running: 2, calisthenics: 2, sleep: 2, piano: 2 });
    assert.equal(easy.length, 6);
    assert.equal(hard.length, 6);
    for (let i = 0; i < 6; i++) {
      assert.ok(hard[i].xp > easy[i].xp, `Hard XP must exceed Easy XP for ${hard[i].track}`);
    }
  }
});

test('Lv 1 quests include 5-6h combined study (analog + school), 500m run, alarm sleep quest, and optional piano', () => {
  const lv1 = getDailyQuestsForLevel(1);
  const byTrack = Object.fromEntries(lv1.map((q) => [q.track, q]));
  assert.match(byTrack.running.target, /500m/i);
  assert.match(byTrack.sleep.target, /22:00|6:00|06:00/i);
  assert.equal(byTrack.piano.optional, true);
  assert.ok(byTrack.analog.studyHours + byTrack.school.studyHours >= 5);
});

test('Boss Quest defines 9 stages for gpdk045 2-stage OTA with deadline 2026-12-17', () => {
  assert.equal(BOSS_DEADLINE, '2026-12-17');
  assert.equal(BOSS_STAGES.length, 9);
});

test('roadmap covers all 10 tiers for every track', () => {
  for (const track of Object.keys(TRACK_META) as Array<keyof typeof TRACK_META>) {
    assert.equal(getRoadmapByTrack(track).length, 10);
  }
});
