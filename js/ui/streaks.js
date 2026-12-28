// The dashboard card for study streaks and badges.
import { html } from '../core/html.js';
import { today, addDays } from '../core/dates.js';
import { activeDays, streak, badges, onTime, summary } from '../core/progress.js';
import { t } from '../i18n/index.js';
import { store } from '../store.js';
import { date } from './components.js';
import { focusLog } from './focus.js';
import { icon } from './icons.js';

const ICONS = { first: 'check', ten: 'tasks', fifty: 'award', punctual: 'clock', focus: 'timer', deep: 'timer', sender: 'upload', scholar: 'book', streak3: 'sun', streak7: 'sun', streak30: 'award', semester: 'archive' };

export function streakCard() {
  const data = store.data;
  const tasks = [data, ...data.semesters].flatMap(s => s.tasks);
  const log = focusLog();
  const days = activeDays(tasks, log);
  const { current, best } = streak(days, today());
  const all = badges({
    done: tasks.filter(x => x.completed || x.submitted).length,
    onTime: tasks.filter(onTime).length,
    sessions: Object.values(log).reduce((a, b) => a + b, 0),
    best, semesters: data.semesters.length,
    submitted: tasks.filter(x => x.submitted).length,
    topics: summary({ exams: [data, ...data.semesters].flatMap(x => x.exams) }).topics
  });
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  return html`<section class="card streak-card">
    <div class="card-head"><div><h2>${t('streak.title')}</h2><p>${t(days.has(today()) ? 'streak.doneToday' : 'streak.notYet')}</p></div></div>
    <div class="streak-top"><div class="streak-now"><b>${current}</b><span>${t('streak.days')}</span></div><p>${t('streak.best', { n: best })}</p></div>
    <ol class="streak-week">${week.map(day => html`<li class="${days.has(day) ? 'on' : ''}">
      <i>${days.has(day) ? icon('check') : ''}</i><span aria-hidden="true">${date(day, { weekday: 'narrow' })}</span>
      <span class="sr-only">${date(day, { weekday: 'long' })}: ${t(days.has(day) ? 'streak.active' : 'streak.idle')}</span></li>`)}</ol>
    <h3 class="badge-title">${t('badge.title', { n: all.filter(b => b.earned).length, total: all.length })}</h3>
    <ul class="badges">${all.map(b => html`<li class="${b.earned ? 'earned' : ''}">
      <i>${icon(ICONS[b.key])}</i><b>${t(`badge.${b.key}`)}</b><small>${t(`badge.${b.key}Help`)}${b.earned ? '' : ` · ${b.value}/${b.goal}`}</small></li>`)}</ul>
  </section>`;
}
