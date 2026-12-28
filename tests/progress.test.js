// Semester summary, study streaks and badges.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTask, setTaskFlags } from '../js/core/model.js';
import { summary, activeDays, streak, badges } from '../js/core/progress.js';
import { today } from '../js/core/dates.js';

test('the finishing day is recorded once and dropped when unticked', () => {
  const task = normalizeTask({ id: 't', title: 'a', course: 'c' });
  assert.equal('doneAt' in task, false);
  setTaskFlags(task, { completed: true });
  assert.equal(task.doneAt, today());
  task.doneAt = '2026-01-01';
  setTaskFlags(task, { submitted: true });
  assert.equal(task.doneAt, '2026-01-01');
  setTaskFlags(task, { completed: false, submitted: false });
  assert.equal('doneAt' in task, false);
  // Work finished before dates were recorded stays undated.
  const old = normalizeTask({ id: 'o', completed: true });
  setTaskFlags(old, { submitted: true });
  assert.equal('doneAt' in old, false);
});

test('a streak runs across months and survives until the day is over', () => {
  const days = activeDays([{ completed: true, doneAt: '2026-01-30' }, { completed: false, doneAt: '2026-01-10' }], { '2026-01-31': 2, '2026-02-01': 1, '2026-01-05': 0 });
  assert.deepEqual(streak(days, '2026-02-01'), { current: 3, best: 3 });
  assert.deepEqual(streak(days, '2026-02-02'), { current: 3, best: 3 });
  assert.deepEqual(streak(days, '2026-02-03'), { current: 0, best: 3 });
});

test('the semester summary and badges', () => {
  const s = summary({
    courses: [{ id: 'c' }],
    tasks: [{ course: 'c', completed: true, doneAt: '2026-03-01', due: '2026-03-02' }, { course: 'c', completed: false }],
    exams: [{ status: 'completed', topics: [1, 2], revised: [1] }]
  });
  assert.deepEqual([s.done, s.tasks, s.percent, s.onTime, s.dated, s.examsDone, s.topics, s.top.count], [1, 2, 50, 1, 1, 1, 1, 1]);
  const earned = badges({ done: 12, best: 3 }).filter(b => b.earned).map(b => b.key);
  assert.deepEqual(earned, ['first', 'ten', 'streak3']);
  assert.deepEqual(badges({ submitted: 10, topics: 19 }).filter(b => b.earned).map(b => b.key), ['sender']);
  assert.equal(badges({ topics: 25 }).find(b => b.key === 'scholar').value, 20);
  assert.equal(badges({}).length, 12);
});
