# 💪 FitTracker

**Theo dõi tập luyện** — Dashboard thống kê, tuần view, lịch sử buổi tập.

## Tính năng

### 📊 Dashboard
- 4 thẻ thống kê: Buổi tập tuần / Chuỗi ngày / Calories tuần / Tổng buổi
- 📈 Biểu đồ tuần (7 ngày, calorie)
- 🏆 Bài tập phổ biến nhất

### 📅 Tuần này
- 7 ngày (từ thứ 2 đến chủ nhật)
- Card ngày có đánh dấu hôm nay
- Xem chi tiết từng buổi: loại, thời gian, calories, bài tập

### ➕ Lịch sử
- Thêm buổi tập: ngày, loại (cardio/tạ/yoga/HIIT), thời gian, calories, bài tập, ghi chú
- Xóa buổi tập

## Cấu trúc
```
fit-tracker/
├── index.html        # SPA 3 views (Dashboard / Week / Log)
├── style.css         # Design system (green fitness)
├── app.js            # State, render, persistence
├── js/
│   ├── utils.js      # Pure helpers (week/streak/totals/validation)
│   └── data.js       # Seed sessions (last 7 days)
├── tests/            # 14 tests (node:test)
├── package.json
├── LICENSE
├── .gitignore
└── README.md
```

## Chạy test
```bash
npm test
```

**14 tests pass** ✓

## Dữ liệu localStorage
Key `fit-tracker:state:v1` — JSON: `{ version, sessions[] }`.

## License
MIT — xem file [LICENSE](./LICENSE).
