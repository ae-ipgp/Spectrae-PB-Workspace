// Semester names follow the calendar, and restoring never loses courses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalizeCourse, archiveSemester, restoreSemester } from '../js/core/model.js';
import { slotFromName, slotOfRecords, suggestedSlot } from '../js/core/results.js';

const slot = (program, number) => ({ program, number });

test('an official semester name is read back in either language', () => {
  assert.deepEqual(slotFromName('PISMP · Tahun 1 Semester II'), slot('PISMP', 2));
  assert.deepEqual(slotFromName('PISMP · Year 2 Semester I'), slot('PISMP', 4));
  assert.equal(slotFromName('Semester 6, 2026'), null);
});

test('the suggested semester follows the one that ended, not today', () => {
  const ended = slot('PISMP', 1);
  assert.deepEqual(suggestedSlot(ended, '2026-12-20'), slot('PISMP', 2));
  assert.deepEqual(suggestedSlot(ended, '2027-01-15'), slot('PISMP', 2));
  assert.deepEqual(suggestedSlot(ended, '2027-09-01'), slot('PISMP', 4));
  assert.deepEqual(slotOfRecords({ tasks: [{ due: '2026-09-01' }], exams: [{ date: '2026-12-10' }] }), slot('PISMP', 1));
});

test('restoring keeps courses added since archiving', () => {
  const data = emptyData();
  data.courses = [normalizeCourse({ id: 'OLD1', name: 'a' })];
  data.tasks = [{ id: 't', course: 'OLD1' }];
  const semester = archiveSemester(data, 'S1');
  data.courses.push(normalizeCourse({ id: 'NEW1', name: 'b' }));
  assert.equal(restoreSemester(data, semester.id), true);
  assert.deepEqual(data.courses.map(c => c.id), ['OLD1', 'NEW1']);
});
