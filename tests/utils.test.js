import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateStr, addDays, weekStart, weekDays, normalizeSession, normalizeState,
  sessionsInWeek, weekTotals, streak, bestByType, topExercises,
  searchSessions, filterByDate, formatDuration, WORKOUT_TYPES, TYPE_LABELS,
} from '../js/utils.js';
import { SEED_SESSIONS_TEMPLATE } from '../js/data.js';

test('dateStr, addDays, weekStart, weekDays', () => {
  assert.equal(dateStr(new Date(2026, 11, 26)), '2026-12-26');
  assert.equal(dateStr(addDays(new Date(2026, 0, 31), 1)), '2026-02-01');
  const start = weekStart(new Date(2026, 11, 26));
  assert.equal(dateStr(start), '2026-12-21');
  const days = weekDays(new Date(2026, 11, 26));
  assert.equal(days.length, 7);
  assert.equal(days[0], '2026-12-21');
});

test('normalizeSession validates duration and date', () => {
  assert.equal(normalizeSession({ duration: 0, date: '2026-12-26' }), null);
  const s = normalizeSession({ duration: 45, date: 'bogus', type: 'bogus', exercises: ['A', '', 'B'], kcal: 300 });
  assert.equal(s.duration, 45);
  assert.equal(s.type, 'cardio'); // fallback
  assert.equal(s.exercises.length, 2);
  assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/);
});

test('normalizeState strips invalid sessions', () => {
  const s = normalizeState({ sessions: [null, { duration: 30, date: '2026-12-26' }] });
  assert.equal(s.sessions.length, 1);
});

test('sessionsInWeek filters by week', () => {
  const sessions = [
    { date: '2026-12-22' },
    { date: '2026-12-26' },
    { date: '2026-12-28' },
  ];
  const week = sessionsInWeek(sessions, '2026-12-21');
  assert.equal(week.length, 2);
});

test('weekTotals sums sessions and kcal', () => {
  const sessions = [
    { type: 'cardio', duration: 30, kcal: 200 },
    { type: 'cardio', duration: 45, kcal: 300 },
    { type: 'strength', duration: 60, kcal: 250 },
  ];
  const t = weekTotals(sessions);
  assert.equal(t.sessions, 3);
  assert.equal(t.duration, 135);
  assert.equal(t.kcal, 750);
  assert.equal(t.byType.cardio, 2);
});

test('streak counts consecutive days ending today', () => {
  const today = dateStr();
  const sessions = [
    { date: today },
    { date: dateStr(addDays(new Date(today + 'T00:00:00'), -1)) },
    { date: dateStr(addDays(new Date(today + 'T00:00:00'), -2)) },
    { date: dateStr(addDays(new Date(today + 'T00:00:00'), -4)) },
  ];
  assert.equal(streak(sessions, today), 3);
});

test('streak returns 0 when today not done', () => {
  const today = dateStr();
  const yesterday = dateStr(addDays(new Date(today + 'T00:00:00'), -1));
  assert.equal(streak([{ date: yesterday }], today), 0);
});

test('bestByType finds longest session per type', () => {
  const sessions = [
    { type: 'cardio', duration: 30, date: '2026-12-01' },
    { type: 'cardio', duration: 50, date: '2026-12-05' },
    { type: 'strength', duration: 45, date: '2026-12-03' },
  ];
  const best = bestByType(sessions);
  assert.equal(best.cardio.duration, 50);
  assert.equal(best.strength.duration, 45);
});

test('topExercises counts exercise frequency', () => {
  const sessions = [
    { exercises: ['Chạy', 'Nhảy'] },
    { exercises: ['Chạy', 'Squat'] },
    { exercises: ['Chạy'] },
  ];
  const top = topExercises(sessions, 2);
  assert.equal(top[0].name, 'Chạy');
  assert.equal(top[0].count, 3);
});

test('searchSessions matches date/notes/exercises/type', () => {
  const sessions = [
    { date: '2026-12-26', notes: 'Chạy bộ', exercises: ['Chạy'], type: 'cardio' },
    { date: '2026-12-25', notes: 'Tạ', exercises: ['Squat'], type: 'strength' },
  ];
  assert.equal(searchSessions(sessions, 'chạy').length, 1);
  assert.equal(searchSessions(sessions, 'strength').length, 0); // label includes emoji not 'strength'
  assert.equal(searchSessions(sessions, 'Tạ').length, 1);
});

test('filterByDate filters by range', () => {
  const sessions = [{ date: '2026-12-01' }, { date: '2026-12-10' }, { date: '2026-12-25' }];
  assert.equal(filterByDate(sessions, '2026-12-05', '2026-12-30').length, 2);
});

test('formatDuration renders hours and minutes', () => {
  assert.equal(formatDuration(45), '45 phút');
  assert.equal(formatDuration(90), '1h 30p');
  assert.equal(formatDuration(120), '2h');
});

test('seed template structure', () => {
  assert.ok(SEED_SESSIONS_TEMPLATE.length >= 4);
  SEED_SESSIONS_TEMPLATE.forEach(t => assert.ok(WORKOUT_TYPES.includes(t.type)));
});

test('TYPE_LABELS has all types', () => {
  WORKOUT_TYPES.forEach(t => assert.ok(TYPE_LABELS[t]));
});
