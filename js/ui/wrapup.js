// The summary shown when a semester ends, and again from the history.
import { html } from '../core/html.js';
import { summary } from '../core/progress.js';
import { t } from '../i18n/index.js';
import { openModal } from './modal.js';
import { courseName } from './components.js';
import { shower } from './celebrate.js';
import { icon } from './icons.js';

/** `next`, when given, is offered as the step after the summary (setting up the new semester). */
export function openWrapUp(semester, files, next) {
  const s = summary(semester);
  const tile = (value, label) => html`<div><b>${value}</b><span>${label}</span></div>`;
  openModal({
    title: t('wrap.title'),
    guard: false,
    body: html`<div class="wrap-hero"><i>${icon('award')}</i><h3>${semester.name}</h3>
        <p>${s.tasks ? t(s.percent >= 50 ? 'wrap.percent' : 'wrap.percentLow', { n: s.percent }) : t('wrap.noTasks')}</p></div>
      <div class="wrap-stats">
        ${tile(`${s.done}/${s.tasks}`, t('wrap.tasks'))}
        ${tile(s.submitted, t('task.submitted'))}
        ${tile(`${s.examsDone}/${s.exams}`, t('wrap.exams'))}
        ${tile(s.courses, t('nav.courses'))}
        ${s.dated ? tile(`${s.onTime}/${s.dated}`, t('wrap.onTime')) : ''}
        ${s.topics ? tile(s.topics, t('wrap.topics')) : ''}
        ${files ? tile(files, t('course.files')) : ''}
      </div>
      ${s.top ? html`<p class="wrap-top">${t('wrap.top', { name: courseName(s.top.course), n: s.top.count })}</p>` : ''}`,
    actions: next
      ? html`<button type="button" class="btn" data-action="close-modal">${t('semester.later')}</button>
          <button type="submit" class="btn primary">${t('wrap.next')}</button>`
      : html`<button type="button" class="btn primary" data-action="close-modal">${t('common.done')}</button>`,
    onSubmit: next ? () => { next(); return false; } : undefined
  });
  if (next && s.done + s.examsDone > 0) shower();
}
