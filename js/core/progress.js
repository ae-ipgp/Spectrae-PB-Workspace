// What has been finished: the semester summary, study streaks and badges.
import { addDays, isDate } from './dates.js';
import { revision } from './model.js';

const finished = task => Boolean(task.completed || task.submitted);
/** Finished on or before the due date. Unknown (false) for work finished before dates were recorded. */
export const onTime = task => Boolean(finished(task) && task.doneAt && task.due && task.doneAt <= task.due);

export function summary({ courses = [], tasks = [], exams = [] }) {
  const done = tasks.filter(finished);
  const dated = done.filter(x => x.doneAt && x.due);
  const perCourse = courses.map(course => ({ course, count: done.filter(x => x.course === course.id).length }))
    .sort((a, b) => b.count - a.count);
  return {
    courses: courses.length,
    tasks: tasks.length, done: done.length,
    submitted: tasks.filter(x => x.submitted).length,
    percent: tasks.length ? Math.round((done.length / tasks.length) * 100) : 0,
    onTime: dated.filter(onTime).length, dated: dated.length,
    exams: exams.length, examsDone: exams.filter(x => x.status === 'completed').length,
    topics: exams.reduce((total, exam) => total + revision(exam).done.length, 0),
    top: perCourse[0]?.count ? perCourse[0] : null
  };
}

/** Days with a finished task or a focus session. */
export function activeDays(tasks, focusLog = {}) {
  const days = new Set(tasks.filter(finished).map(x => x.doneAt).filter(isDate));
  for (const [day, sessions] of Object.entries(focusLog)) if (isDate(day) && sessions > 0) days.add(day);
  return days;
}

/** The run ending today (or yesterday, so it is not lost before the day is over) and the longest ever. */
export function streak(days, today) {
  let current = 0;
  for (let day = days.has(today) ? today : addDays(today, -1); days.has(day); day = addDays(day, -1)) current++;
  let best = 0;
  let run = 0;
  let previous = '';
  for (const day of [...days].sort()) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return { current, best };
}

const BADGES = [
  ['first', 'done', 1], ['ten', 'done', 10], ['fifty', 'done', 50], ['punctual', 'onTime', 5],
  ['focus', 'sessions', 1], ['deep', 'sessions', 25],
  ['sender', 'submitted', 10], ['scholar', 'topics', 20],
  ['streak3', 'best', 3], ['streak7', 'best', 7], ['streak30', 'best', 30], ['semester', 'semesters', 1]
];

/** Badges are worked out from the records each time, so there is nothing extra to sync. */
export function badges(totals) {
  return BADGES.map(([key, measure, goal]) => {
    const value = Math.min(totals[measure] || 0, goal);
    return { key, goal, value, earned: value >= goal };
  });
}
