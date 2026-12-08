import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkMathAnswer,
  generateMathChallenge,
} from '../src/data/mathChallenge.ts';

test('generateMathChallenge produces clean multiplication or exact integer division problems', () => {
  for (let i = 0; i < 40; i++) {
    const q = generateMathChallenge();
    assert.ok(q.prompt.includes('×') || q.prompt.includes('÷'), `Unexpected prompt: ${q.prompt}`);
    assert.ok(Number.isInteger(q.answer) && q.answer > 0);
    assert.equal(checkMathAnswer(q, String(q.answer)), true);
    assert.equal(checkMathAnswer(q, String(q.answer + 1)), false);
    assert.equal(checkMathAnswer(q, ''), false);
    assert.equal(checkMathAnswer(q, 'abc'), false);
  }
});
