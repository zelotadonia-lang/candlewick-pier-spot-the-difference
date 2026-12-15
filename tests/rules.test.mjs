// Rule checks for Last Ferry at Candlewick Pier. Run: node tests/rules.test.mjs
import assert from 'node:assert/strict';
import { LEVELS, TOTAL_DIFFERENCES } from '../game/src/levels.js';
import {
  formatTime, hitDifference, pointsForFind, quadrantName, quadrantOf, timeBonus,
} from '../game/src/rules.js';

// Four scenes, rising counts, 34 differences in the evening.
assert.equal(LEVELS.length, 4);
assert.deepEqual(LEVELS.map((level) => level.differences.length), [7, 8, 9, 10]);
assert.equal(TOTAL_DIFFERENCES, 34);

// Every difference sits inside the panel, has a unique id, and a fair radius.
for (const level of LEVELS) {
  const ids = new Set();
  for (const diff of level.differences) {
    assert.ok(!ids.has(diff.id), `${level.id}/${diff.id} duplicated`);
    ids.add(diff.id);
    assert.ok(diff.x > 0 && diff.x < 560 && diff.y > 0 && diff.y < 420,
      `${level.id}/${diff.id} outside the panel`);
    assert.ok(diff.r >= 24 && diff.r <= 50, `${level.id}/${diff.id} radius ${diff.r}`);
    assert.ok(diff.label.length > 8, `${level.id}/${diff.id} needs a label`);
  }
  // No two differences overlap so closely that one click is ambiguous.
  for (let i = 0; i < level.differences.length; i += 1) {
    for (let j = i + 1; j < level.differences.length; j += 1) {
      const a = level.differences[i];
      const b = level.differences[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      assert.ok(distance > (a.r + b.r) * 0.55,
        `${level.id}: ${a.id} and ${b.id} are ${Math.round(distance)}px apart`);
    }
  }
}

// Clicking a difference's centre finds it; a far corner finds nothing.
const pier = LEVELS[0];
const sign = pier.differences.find((diff) => diff.id === 'sign');
assert.equal(hitDifference(pier, sign.x, sign.y, new Set()).id, 'sign');
assert.equal(hitDifference(pier, 550, 12, new Set()), null);
// A found difference cannot be found twice.
assert.equal(hitDifference(pier, sign.x, sign.y, new Set(['sign'])), null);

// Scoring: streaks pay more, time left pays at the end.
assert.equal(pointsForFind(0), 100);
assert.equal(pointsForFind(4), 200);
assert.equal(pointsForFind(99), 300);
assert.equal(timeBonus(42), 420);
assert.equal(timeBonus(-3), 0);

// Hints name the right quarter.
assert.equal(quadrantName(quadrantOf(100, 80)), 'upper left');
assert.equal(quadrantName(quadrantOf(450, 330)), 'lower right');

assert.equal(formatTime(95), '1:35');
assert.equal(formatTime(9.2), '0:10');
assert.equal(formatTime(0), '0:00');

console.log('rules.test.mjs: all checks passed (4 scenes, 34 differences)');
