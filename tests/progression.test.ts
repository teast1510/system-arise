import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_DEADLINE,
  BOSS_STAGES,
  TRACK_META,
  calculateTierXp,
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

test('calculateTierXp increases strictly across tiers 0..9 (Lv 1..100)', () => {
  let prev = calculateTierXp(30, 0);
  for (let tier = 1; tier <= 9; tier++) {
    const cur = calculateTierXp(30, tier);
    assert.ok(cur > prev, `Tier ${tier} XP (${cur}) must exceed tier ${tier - 1} (${prev})`);
    prev = cur;
  }
});

test('getHunterRank maps Lv 1 to E-Rank and Lv 100 to SHADOW MONARCH', () => {
  assert.equal(getHunterRank(1).rank, 'E');
  assert.equal(getHunterRank(100).rank, 'SHADOW MONARCH');
});

test('getTierForLevel maps Lv 1-10 -> 0, Lv 11-20 -> 1, ..., Lv 91-100 -> 9 strictly', () => {
  assert.equal(getTierForLevel(1), 0);
  assert.equal(getTierForLevel(10), 0);
  assert.equal(getTierForLevel(11), 1);
  assert.equal(getTierForLevel(50), 4);
  assert.equal(getTierForLevel(100), 9);
});

test('higher levels unlock both harder activities and higher XP automatically', () => {
  const lv1 = getDailyQuestsForLevel(1);
  const lv15 = getDailyQuestsForLevel(15);
  const lv95 = getDailyQuestsForLevel(95);
  assert.equal(lv1.length, 6);
  for (let i = 0; i < 6; i++) {
    assert.notEqual(lv1[i].target, lv15[i].target);
    assert.notEqual(lv15[i].target, lv95[i].target);
    assert.ok(lv15[i].xp > lv1[i].xp);
    assert.ok(lv95[i].xp > lv15[i].xp);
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
