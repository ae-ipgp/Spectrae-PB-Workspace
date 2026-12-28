import test from 'node:test';
import assert from 'node:assert/strict';
import { isDate } from '../js/core/dates.js';
import { normalizeData } from '../js/core/model.js';

test('dates that do not exist are rejected', () => {
  for (const bad of ['2026-13-45', '2026-02-30', '9999-99-99', '2027-02-29', '']) assert.equal(isDate(bad), false, bad);
  for (const good of ['2026-12-31', '2028-02-29', '2026-01-01']) assert.equal(isDate(good), true, good);
});

test('records with missing fields never read as "undefined"', () => {
  const data = normalizeData({ courses: [{ id: 'A1' }], tasks: [{ id: 't' }], exams: [{ id: 'e' }], documents: [{ id: 'd' }] });
  assert.equal(data.courses[0].name, '');
  assert.deepEqual([data.tasks[0].title, data.tasks[0].course, data.tasks[0].type], ['', '', 'Lain-lain']);
  assert.equal(data.exams[0].course, '');
  assert.equal(data.documents[0].course, '');
});

test('a damaged archive date is dropped', () => {
  const data = normalizeData({ semesters: [{ id: 'a', archivedAt: 'soon' }, { id: 'b', archivedAt: '2026-05-30T00:00:00Z' }] });
  assert.deepEqual(data.semesters.map(s => s.archivedAt), ['', '2026-05-30T00:00:00Z']);
});
