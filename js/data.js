// FitTracker — seed sessions (last 7 days)
export const SEED_SESSIONS_TEMPLATE = [
  { type: 'cardio', duration: 45, kcal: 320, dayOffset: 0, exercises: ['Chạy bộ', 'Nhảy dây'], notes: 'Hôm nay chạy nhanh' },
  { type: 'strength', duration: 60, kcal: 420, dayOffset: -1, exercises: ['Kèng tạ', 'Chống đẩy', 'Squat'], notes: 'Kỳ sức mạnh' },
  { type: 'yoga', duration: 30, kcal: 140, dayOffset: -2, exercises: ['Hít thở', 'Poses yoga'], notes: 'Giãn gân cốt' },
  { type: 'HIIT', duration: 25, kcal: 280, dayOffset: -3, exercises: ['Burpee', 'Jumping jack'], notes: 'HIIT ngắn gọn' },
  { type: 'cardio', duration: 40, kcal: 300, dayOffset: -5, exercises: ['Đạp xe'], notes: '' },
];
