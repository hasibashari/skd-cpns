# Arsitektur Aplikasi — CAT SKD CPNS 2026 (Modular Monolith)

## 1. Gambaran Umum

Aplikasi web **CAT SKD CPNS 2026 (Jalur Umum)** menggunakan **Feature-Based Modular Architecture (Modular Monolith)** dengan pemisahan tegas antara:

- **Frontend (`src/`)**: React + Vite + React Router + Tailwind CSS yang dibagi menjadi lapisan `app`, `features`, dan `shared`.
- **Backend (`server/` + `server.ts`)**: Node.js + Express + SQLite (`better-sqlite3`) yang dibagi menjadi lapisan `app`, `modules`, `shared`, dan `infrastructure`.

Seluruh fitur lama, skema database SQLite, endpoint API, aturan *passing grade* Jalur Umum (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166), timer berbasis waktu server, serta isolasi kunci jawaban selama sesi berjalan dipertahankan tanpa perubahan perilaku.

---

## 2. Struktur Folder

### Frontend (`src/`)
```text
src/
├── main.tsx                     # Mount React & global CSS
├── App.tsx                      # Entry point tipis: AppProviders + AppRouter
├── app/
│   ├── layouts/                 # MainLayout & TopBar
│   ├── providers/               # BrowserRouter + AuthProvider
│   └── router/                  # Definisi seluruh route aplikasi
├── features/
│   ├── auth/                    # Login, register, logout, status guest/user
│   ├── dashboard/               # Komposisi halaman beranda & mode switcher
│   ├── packages/                # Katalog paket simulasi & kartu paket
│   ├── practice/                # Filter dan pemilihan latihan per subtes/submateri
│   ├── exam/                    # Pengerjaan CAT, timer server, navigasi 1–110, modal selesai
│   ├── results/                 # Ringkasan skor TWK/TIU/TKP & status passing grade
│   ├── review/                  # Pembahasan soal, bobot opsi TKP 1–5, filter review
│   └── history/                 # Daftar riwayat ujian milik akun atau tamu
└── shared/
    ├── components/              # PreExamModal, ErrorAlert
    ├── constants/               # Label subtes TWK/TIU/TKP
    ├── hooks/                   # useOnlineStatus
    ├── services/                # httpClient (credentials + CSRF header + ApiClientError)
    ├── styles/                  # Tailwind v4 & font tokens
    ├── types/                   # Kontrak domain bersama (SubjectCode, PolicyConfig, SessionSummary)
    └── utils/                   # formatClock, formatDateTimeId
```

### Backend (`server/`)
```text
server/
├── app/
│   ├── app.ts                   # Composition root Express (middleware + routes + error handler)
│   ├── routes.ts                # Registrasi seluruh router & inisialisasi service secara asiklik
│   └── config/env.ts            # Konfigurasi environment & fallback secret
├── infrastructure/
│   ├── database/
│   │   ├── connection.ts        # Koneksi SQLite, PRAGMA foreign_keys/WAL, initSchema
│   │   └── seeds/               # Seed idempoten 110 soal SKD 2026 & paket
│   └── logger/logger.ts         # Logger terstruktur tanpa membocorkan token/sandi
├── shared/
│   ├── constants/policy.ts      # Aturan target SKD 2026 Jalur Umum
│   ├── errors/AppError.ts       # Error terstruktur dengan HTTP status & error code
│   ├── middleware/              # csrf, rateLimit, errorHandler
│   └── types/identity.ts        # CallerIdentity, SessionOwner, identityToOwner
└── modules/
    ├── users/                   # Repository & service entitas users
    ├── auth/                    # Crypto (bcrypt/HS256 JWT/cookie), validation, middleware, service, controller, routes
    ├── questions/               # Query soal/opsi, validasi opsi, static SVG asset aman
    ├── packages/                # Katalog paket aktif & snapshot soal paket
    ├── practice/                # Pemilihan soal latihan berdasarkan subtes & submateri
    ├── sessions/                # Lifecycle sesi, kepemilikan, snapshot soal, DTO aktif tanpa kunci
    ├── answers/                 # Validasi jawaban/deadline & UPSERT ke user_answers
    ├── results/                 # Kalkulasi skor, evaluasi passing grade, finalisasi idempoten
    ├── review/                  # Query khusus pembahasan sesi FINISHED (skor opsi + penjelasan)
    └── history/                 # Daftar riwayat sesi terisolasi per pemilik
```

---

## 3. Tanggung Jawab Layer Backend

1. **Controller (`*.controller.ts`)**: Menerima HTTP request, meneruskan input ke validator/service, dan mengirim HTTP response. Tidak ada kueri SQL di controller.
2. **Service (`*.service.ts`)**: Memegang *business logic*, validasi aturan domain, dan koordinasi transaksi.
3. **Repository (`*.repository.ts`)**: Satu-satunya layer yang menjalankan *prepared statements* SQLite.
4. **Composition Root (`server/app/routes.ts`)**: Merakit seluruh service dalam urutan asiklik (DAG) dan menyuntikkan callback `finalizeExpiredSession` untuk mencegah *circular dependency* antara `sessions`, `answers`, dan `results`.

---

## 4. Alur Komunikasi Utama

- **Memulai Ujian**: `DashboardPage` → `PreExamModal` → `examApi.startSession()` → `POST /api/sessions/start` → `sessions.service` (memilih soal lewat `packages` atau `practice`) → menyimpan snapshot `session_questions`.
- **Pengerjaan & Timer**: `ExamPage` → `useExamSession` + `useServerTimer` → `GET /api/sessions/:id` (mengembalikan soal tanpa `score`/`explanation` + `remainingSeconds` server) → `POST /api/sessions/:id/answer` → `answers.service` (validasi pemilik, deadline, opsi) → UPSERT SQLite.
- **Penyelesaian & Pembahasan**: `POST /api/sessions/:id/finish` → `results.service` (transaksi idempoten menjumlahkan `options.score` via `answers.service`, mengevaluasi *passing grade* hanya untuk `SIMULATION`) → `GET /api/sessions/:id/review` → `review.service` (terkunci sampai `FINISHED`).
