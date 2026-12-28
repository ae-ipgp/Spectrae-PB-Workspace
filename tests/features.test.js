// Target PNGK calculator and exam revision tracker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { soFar, neededAverage } from '../js/core/results.js';
import { normalizeResult, normalizeExam, revision } from '../js/core/model.js';

const result = (number, extra) => normalizeResult({ id: `r${number}`, program: 'PISMP', number, ...extra });

test('the calculator starts from the latest slip totals', () => {
  const state = soFar([result(1, { gpa: 3, credits: 20 }), result(2, { gpa: 3.5, credits: 20, totalPoints: 130, totalCredits: 40 })], 'PISMP');
  assert.deepEqual([state.points, state.credits, state.remaining, state.typicalCredits], [130, 40, 10, 20]);
});

test('the needed average, and when a target is out of reach', () => {
  assert.equal(neededAverage({ points: 60, credits: 20 }, 20, 3.5).needed, 4);
  assert.equal(neededAverage({ points: 60, credits: 20 }, 20, 3.25).grade, 'A-');
  const far = neededAverage({ points: 40, credits: 20 }, 20, 3.5);
  assert.equal(far.reachable, false);
  assert.equal(far.best, 3);
  assert.equal(neededAverage({ points: 0, credits: 0 }, 0, 3), null);
});

test('revised topics only count while the exam has them', () => {
  const exam = normalizeExam({ id: 'e', course: 'c', topics: [1, 2, 3, 4], revised: [2, 4, 9] });
  assert.deepEqual(exam.revised, [2, 4]);
  assert.equal(revision(exam).percent, 50);
  assert.equal(revision({ topics: [] }).percent, 0);
});
