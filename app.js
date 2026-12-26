// FitTracker — app logic
import {
  STORAGE_KEY, WORKOUT_TYPES, TYPE_LABELS, dateStr, addDays, weekStart, weekDays,
  normalizeSession, normalizeState, sessionsInWeek, weekTotals, streak,
  bestByType, topExercises, searchSessions, formatDuration, genId,
} from './js/utils.js';
import { SEED_SESSIONS_TEMPLATE } from './js/data.js';

const $ = id => document.getElementById(id);

let currentWeek = weekStart(new Date());

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    const normalized = normalizeState(parsed);
    if (!normalized.sessions.length) return seed();
    return normalized;
  } catch {
    return seed();
  }
}

function seed() {
  const today = new Date();
  const sessions = SEED_SESSIONS_TEMPLATE.map(t => normalizeSession({
    id: genId('s'),
    date: dateStr(addDays(today, t.dayOffset || 0)),
    type: t.type,
    duration: t.duration,
    kcal: t.kcal,
    exercises: t.exercises || [],
    notes: t.notes || '',
  })).filter(Boolean);
  const s = normalizeState({ sessions });
  save(s);
  return s;
}

function save(s = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function setView(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  if (name === 'dashboard') renderDashboard();
  if (name === 'week') renderWeek();
  if (name === 'log') renderLog();
}

// ---------- dashboard ----------
function renderDashboard() {
  const today = new Date();
  const week = sessionsInWeek(state.sessions, dateStr(currentWeek));
  const totals = weekTotals(week);
  const streakCount = streak(state.sessions, dateStr(today));
  const kcalAll = state.sessions.reduce((s, x) => s + (x.kcal || 0), 0);

  $('statsGrid').innerHTML = `
    <div class="stat-card"><div class="label">Buổi tập tuần này</div><div class="value">${totals.sessions}</div><div class="sub">${formatDuration(totals.duration)}</div></div>
    <div class="stat-card"><div class="label">Chuỗi ngày</div><div class="value">🔥 ${streakCount}</div><div class="sub">ngày liên tiếp</div></div>
    <div class="stat-card"><div class="label">Calories (tuần)</div><div class="value">${totals.kcal}</div><div class="sub">tổng ${kcalAll}</div></div>
    <div class="stat-card"><div class="label">Buổi tập (tổng)</div><div class="value">${state.sessions.length}</div><div class="sub">tất cả thời gian</div></div>
  `;

  // week bars (7 days)
  const days = weekDays(currentWeek);
  const maxKcal = Math.max(1, ...days.map(d => week.filter(s => s.date === d).reduce((sum, s) => sum + (s.kcal || 0), 0)));
  $('weekBars').innerHTML = days.map(d => {
    const daySessions = week.filter(s => s.date === d);
    const kcal = daySessions.reduce((sum, s) => sum + (s.kcal || 0), 0);
    const height = Math.max(4, (kcal / maxKcal) * 100);
    const label = ['T2','T3','T4','T5','T6','T7','CN'][(new Date(d + 'T00:00:00').getDay() + 6) % 7];
    const isToday = d === dateStr();
    return `
      <div class="week-bar ${isToday ? 'today' : ''}">
        <div class="bar-track"><div class="bar-fill" style="height:${height}%"></div></div>
        <div class="bar-label">${label}</div>
        <div class="bar-kcal">${kcal > 0 ? kcal + ' kcal' : '—'}</div>
      </div>`;
  }).join('');

  // top exercises
  const top = topExercises(state.sessions, 5);
  $('topExercises').innerHTML = top.length
    ? top.map((e, i) => `
      <div class="exercise-row">
        <div class="exercise-rank">#${i + 1}</div>
        <div class="exercise-name">${escapeHtml(e.name)}</div>
        <div class="exercise-count">${e.count} buổi</div>
      </div>`).join('')
    : '<div class="empty">Chưa có bài tập nào được ghi 💪</div>';

  // topbar
  $('topbarStats').innerHTML = `<span class="stat-pill">⭐ <strong>${state.sessions.length}</strong> buổi</span><span class="stat-pill">🔥 <strong>${streakCount}</strong> ngày</span><span class="stat-pill">⚡ <strong>${totals.kcal}</strong> kcal tuần</span>`;
}

// ---------- week view ----------
function renderWeek() {
  const start = currentWeek;
  const end = addDays(start, 6);
  $('weekLabel').textContent = `${start.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} → ${end.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`;

  const days = weekDays(currentWeek);
  $('weekDays').innerHTML = days.map(d => {
    const daySessions = state.sessions.filter(s => s.date === d).sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
    const totalDuration = daySessions.reduce((sum, s) => sum + s.duration, 0);
    const kcal = daySessions.reduce((sum, s) => sum + (s.kcal || 0), 0);
    const label = ['CN','T2','T3','T4','T5','T6','T7'][new Date(d + 'T00:00:00').getDay()];
    const isToday = d === dateStr();
    return `
      <div class="day-card ${isToday ? 'today' : ''}">
        <div class="day-head">
          <div class="day-name">${label} ${d.slice(5).replace('-', '/')}</div>
          <div class="day-total">${totalDuration} phút</div>
        </div>
        ${daySessions.length ? daySessions.map(s => `
          <div class="session-item">
            <div class="session-head">
              <span class="session-type-emoji">${TYPE_LABELS[s.type]?.split(' ')[0] || '📝'}</span>
              <span class="session-type">${s.type.toUpperCase()}</span>
            </div>
            <div class="session-duration">${s.duration} phút · ${s.kcal} kcal</div>
            ${s.exercises?.length ? `<div class="session-ex">${escapeHtml(s.exercises.join(', '))}</div>` : ''}
          </div>`).join('') : '<div class="day-empty">Chưa tập</div>'}
      </div>`;
  }).join('');

  $('topbarStats').innerHTML = `<span class="stat-pill">🔥 <strong>${streak(state.sessions, dateStr())}</strong> ngày</span>`;
}

// ---------- log view ----------
function renderLog() {
  const sorted = [...state.sessions].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''));
  $('historyList').innerHTML = sorted.length
    ? sorted.map(s => `
      <div class="history-item">
        <div class="history-emoji">${TYPE_LABELS[s.type]?.split(' ')[0] || '📝'}</div>
        <div class="history-info">
          <div class="history-title">${escapeHtml(s.exercises?.[0] || s.type.toUpperCase())}${s.exercises?.length > 1 ? ` +${s.exercises.length - 1}` : ''}</div>
          <div class="history-meta">${s.date} · ${s.type.toUpperCase()}${s.notes ? ` · ${escapeHtml(s.notes)}` : ''}</div>
        </div>
        <div class="history-duration">${s.duration}'</div>
        <button class="history-del" data-action="delete" data-id="${s.id}" aria-label="Xóa">✕</button>
      </div>`).join('')
    : '<div class="empty">Chưa có buổi tập nào</div>';

  $('historyList').querySelectorAll('[data-action="delete"]').forEach(btn => {
    btn.addEventListener('click', () => deleteSession(btn.dataset.id));
  });
}

function deleteSession(id) {
  const s = state.sessions.find(x => x.id === id);
  state.sessions = state.sessions.filter(x => x.id !== id);
  save();
  renderLog();
  renderDashboard();
  toast(`Đã xóa buổi tập ${s ? `"${s.date}"` : ''}`);
}

function addSession(e) {
  e.preventDefault();
  const duration = Math.round(Number($('fDuration').value) || 0);
  if (duration <= 0) { toast('Thời gian phải lớn hơn 0'); return; }
  const exercises = $('fExercises').value.split(',').map(s => s.trim()).filter(Boolean);
  const session = normalizeSession({
    id: genId('s'),
    date: $('fDate').value || dateStr(),
    type: $('fType').value,
    duration,
    kcal: Number($('fKcal').value) || 0,
    exercises,
    notes: $('fNotes').value,
  });
  if (!session) { toast('Dữ liệu không hợp lệ'); return; }
  state.sessions.push(session);
  save();
  $('sessionForm').reset();
  $('fDuration').value = '30';
  $('fKcal').value = '250';
  $('fDate').value = dateStr();
  toast(`Đã thêm buổi tập ${session.duration} phút`);
  renderLog();
  renderDashboard();
}

// ---------- init ----------
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));
  $('btnPrevWeek').addEventListener('click', () => { currentWeek = addDays(currentWeek, -7); renderWeek(); renderDashboard(); });
  $('btnNextWeek').addEventListener('click', () => { currentWeek = addDays(currentWeek, 7); renderWeek(); renderDashboard(); });
  $('sessionForm').addEventListener('submit', addSession);
  $('fDate').value = dateStr();
  renderDashboard();
});
