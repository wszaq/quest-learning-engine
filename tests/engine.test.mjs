import assert from 'node:assert/strict';
import test from 'node:test';
import { lesson } from '../lesson.js';
import { bestTestResult, createProgress, reviewCard, scoreAttempt, shuffle } from '../engine.js';

test('shuffling retains items without changing the source order', () => {
  const values = ['a', 'b', 'c'];
  assert.deepEqual(shuffle(values, () => 0), ['b', 'c', 'a']);
  assert.deepEqual(values, ['a', 'b', 'c']);
});

test('best score compares ratios across quiz lengths', () => {
  assert.deepEqual(bestTestResult({
    demo: { score: 2, total: 3 },
    'demo/4': { score: 3, total: 4 },
    'other/4': { score: 4, total: 4 }
  }, 'demo'), { score: 3, total: 4 });
});

test('quiz XP only increases when a result improves', () => {
  const progress = createProgress();
  scoreAttempt(progress, 'demo', 3, 4);
  scoreAttempt(progress, 'demo', 1, 4);
  assert.equal(progress.points['demo/4'], 15);
  scoreAttempt(progress, 'demo', 4, 4);
  assert.equal(progress.points['demo/4'], 20);
  assert.deepEqual(bestTestResult(progress.results, 'demo'), { score: 4, total: 4 });
});

test('quiz records a zero score and rejects invalid input', () => {
  const progress = createProgress();
  scoreAttempt(progress, 'demo', 0, 4);
  assert.deepEqual(progress.results['demo/4'], { score: 0, total: 4 });
  assert.throws(() => scoreAttempt(progress, 'demo', 5, 4), RangeError);
  assert.throws(() => scoreAttempt(progress, 'demo', 0, 0), RangeError);
});

test('reviewing a difficult card clears the flag and awards XP once', () => {
  const progress = createProgress();
  reviewCard(progress, 'bell', false);
  assert.equal(progress.difficult.bell, true);
  reviewCard(progress, 'bell', true);
  reviewCard(progress, 'bell', true);
  assert.equal(progress.difficult.bell, undefined);
  assert.equal(progress.points['card-bell'], 5);
});

test('the demo has unique cards and answer options', () => {
  assert.equal(new Set(lesson.cards.map(card => card.key)).size, lesson.cards.length);
  assert.equal(lesson.timeline.length, 4);
  for (const { answer, wrong, explanation } of lesson.questions) {
    assert.equal(new Set([answer, ...wrong]).size, wrong.length + 1);
    assert.ok(explanation);
  }
});
