// How a semester is written on screen: "PPISMP · Year 1 Semester II" and "January – May 2026".
import { termOf, currentSlot, slotFromName, isEarlier } from '../core/results.js';
import { store } from '../store.js';
import { today } from '../core/dates.js';
import { t } from '../i18n/index.js';

const ROMAN = ['I', 'II', 'III'];

export function semesterName(programme, number) {
  const term = termOf(programme, number);
  if (!term) return programme;
  return t('result.semesterName', { programme, year: term.year, term: ROMAN[term.term - 1] });
}

export function termLabel(programme, number) {
  const term = termOf(programme, number);
  return term ? `${t(`term.${term.term}`)} ${term.calendarYear}` : '';
}

/** Short axis label: PPISMP has one year ("P·II"), PISMP several ("T2·I"). */
export function shortName(programme, number) {
  const term = termOf(programme, number);
  if (!term) return '—';
  return programme === 'PPISMP' ? `P·${ROMAN[term.term - 1]}` : `T${term.year}·${ROMAN[term.term - 1]}`;
}

/** The running semester's official name, e.g. "PPISMP · Year 1 Semester I". */
export function currentSemesterName() {
  const slot = currentSlot(today());
  return slot ? semesterName(slot.program, slot.number) : t('semester.between');
}

export function currentTermLabel() {
  const slot = currentSlot(today());
  return slot ? termLabel(slot.program, slot.number) : '';
}

/** The stored name, unless it is an official semester the calendar has already left behind. */
function chosen() {
  const name = store.data.profile.semesterName;
  const slot = slotFromName(name);
  return !name || isEarlier(slot, currentSlot(today())) ? { name: '', slot: null } : { name, slot };
}

/** The semester name shown across the app. */
export function activeSemesterName() {
  const { name, slot } = chosen();
  if (slot) return semesterName(slot.program, slot.number);
  return name || currentSemesterName();
}

export function activeTermLabel() {
  const { slot } = chosen();
  return slot ? termLabel(slot.program, slot.number) : currentTermLabel();
}
