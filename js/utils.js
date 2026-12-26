// FitTracker — pure helpers
export const STORAGE_KEY = 'fit-tracker:state:v1';

export const WORKOUT_TYPES = ['cardio', 'strength', 'yoga', 'HIIT', 'other'];
export const TYPE_LABELS = {
  cardio: '🏃 Cardio',
  strength: '🏋️ Tạ',
  yoga: '🧘 Yoga',
  HIIT: '⚡ HIIT',
  other: '📝 Khác',
};

export function dateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d, n) {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

export function weekStart(d = new Date()) {
  const out = new Date(d);
  const day = out.getDay();
  const offset = day === 0 ? -6 : 1 - day;
  out.setDate(out.getDate() + offset);
  out.setHours(0, 0, 0, 0);
  return out;
}

export function weekDays(d = new Date()) {
  const start = weekStart(d);
  return Array.from({ length: 7 }, (_, i) => dateStr(addDays(start, i)));
}

export function normalizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const duration = Math.round(Number(raw.duration) || 0);
  if (duration <= 0) return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw.date || '') ? raw.date : dateStr();
  const type = WORKOUT_TYPES.includes(raw.type) ? raw.type : 'cardio';
  const exercises = Array.isArray(raw.exercises)
    ? raw.exercises.map(e => String(e || '').trim().slice(0, 120)).filter(Boolean).slice(0, 12)
    : [];
  return {
    id: raw.id || genId('s'),
    date,
    type,
    duration,
    exercises,
    kcal: Math.max(0, Math.round(Number(raw.kcal) || 0)),
    notes: String(raw.notes || '').trim().slice(0, 300),
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

export function normalizeState(raw) {
  const base = { version: 1, sessions: [] };
  if (!raw || typeof raw !== 'object') return base;
  const sessions = Array.isArray(raw.sessions) ? raw.sessions.map(normalizeSession).filter(Boolean) : [];
  return { version: 1, sessions };
}

export function sessionsInWeek(sessions, weekStartDate) {
  const start = weekStartDate;
  const end = dateStr(addDays(weekStartDate, 6));
  return (sessions || []).filter(s => s.date >= start && s.date <= end);
}

export function weekTotals(sessions) {
  const out = { sessions: 0, duration: 0, kcal: 0, byType: {} };
  (sessions || []).forEach(s => {
    out.sessions += 1;
    out.duration += s.duration;
    out.kcal += s.kcal || 0;
    out.byType[s.type] = (out.byType[s.type] || 0) + 1;
  });
  return out;
}

export function streak(sessions, today = dateStr()) {
  const dates = new Set((sessions || []).map(s => s.date));
  if (!dates.has(today)) return 0;
  let count = 0;
  let d = new Date(today + 'T00:00:00');
  while (dates.has(dateStr(d))) {
    count++;
    d = addDays(d, -1);
  }
  return count;
}

export function bestByType(sessions) {
  const best = {};
  (sessions || []).forEach(s => {
    if (!best[s.type] || s.duration > best[s.type].duration) best[s.type] = s;
  });
  return best;
}

export function topExercises(sessions, n = 5) {
  const counts = {};
  (sessions || []).forEach(s => (s.exercises || []).forEach(e => {
    counts[e] = (counts[e] || 0) + 1;
  }));
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, count]) => ({ name, count }));
}

export function searchSessions(sessions, query = '') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return sessions;
  return (sessions || []).filter(s =>
    s.date.includes(q)
    || (s.notes || '').toLowerCase().includes(q)
    || (s.exercises || []).some(e => e.toLowerCase().includes(q))
    || TYPE_LABELS[s.type].toLowerCase().includes(q)
  );
}

export function filterByDate(sessions, from, to) {
  return (sessions || []).filter(s => {
    if (from && s.date < from) return false;
    if (to && s.date > to) return false;
    return true;
  });
}

export function formatDuration(minutes) {
  const m = Math.round(Number(minutes) || 0);
  if (m < 60) return `${m} phút`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h}h ${rest}p` : `${h}h`;
}

export function genId(prefix = 's') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
