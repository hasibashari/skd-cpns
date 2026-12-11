# Laporan Refactoring Arsitektur — CAT SKD CPNS 2026

## 1. Audit Awal & Identifikasi Masalah

Sebelum refactoring, seluruh fitur sudah berjalan dengan baik, namun struktur kode masih berbentuk lapisan teknis datar dengan beberapa titik konsentrasi tanggung jawab:

- **Backend**:
  - `server/app.ts` menggabungkan routing HTTP, autentikasi, kueri SQL `users`/`packages`/`questions`, penyajian aset SVG, dan error handler dalam satu file.
  - `server/services/sessionService.ts` menggabungkan 6 domain sekaligus (`sessions`, `answers`, `results`, `review`, `history`, dan kueri SQL langsung tanpa repository).
  - `server/auth.ts` menggabungkan utilitas kriptografi, cookie, CSRF middleware, dan rate limiter.
- **Frontend**:
  - `src/lib/api.ts` dan `src/types/api.ts` menggabungkan seluruh layanan HTTP dan tipe dari semua fitur di satu tempat.
  - `src/pages/DashboardPage.tsx` menggabungkan katalog simulasi (`packages`), filter subtes/submateri (`practice`), dan modal pra-ujian.
  - `src/pages/ExamPage.tsx` menggabungkan logika timer server, deteksi offline, state pengerjaan, grid navigasi 1–110, drawer mobile, dan modal konfirmasi selesai.
  - `src/pages/ResultReviewPage.tsx` menggabungkan fitur `results` dan fitur `review` dalam satu file.

---

## 2. Perbandingan Struktur Sebelum & Sesudah

### Sebelum
- **Backend**: `server/app.ts`, `server/auth.ts`, `server/db.ts`, `server/policy.ts`, `server/seed/*`, `server/services/sessionService.ts`
- **Frontend**: `src/App.tsx`, `src/index.css`, `src/components/*`, `src/context/*`, `src/lib/api.ts`, `src/pages/*`, `src/types/api.ts`

### Sesudah (Feature-Based Modular Monolith)
- **Backend**:
  - `server/app/` (`app.ts`, `routes.ts`, `config/env.ts`)
  - `server/infrastructure/` (`database/connection.ts`, `database/seeds/*`, `logger/logger.ts`)
  - `server/shared/` (`constants/policy.ts`, `errors/AppError.ts`, `middleware/*`, `types/identity.ts`)
  - `server/modules/` (`users`, `auth`, `questions`, `packages`, `practice`, `sessions`, `answers`, `results`, `review`, `history`)
- **Frontend**:
  - `src/app/` (`layouts/*`, `providers/*`, `router/*`)
  - `src/shared/` (`components/*`, `constants/*`, `hooks/*`, `services/*`, `styles/*`, `types/*`, `utils/*`)
  - `src/features/` (`auth`, `dashboard`, `packages`, `practice`, `exam`, `results`, `review`, `history`)

---

## 3. Perubahan & Migrasi File

### File Dipindahkan & Dipecah
- `server/db.ts` + `server/seed/*` → `server/infrastructure/database/connection.ts` + `server/infrastructure/database/seeds/*`
- `server/policy.ts` → `server/shared/constants/policy.ts` + `server/modules/results/results.scoring.ts`
- `server/auth.ts` → `server/modules/auth/auth.crypto.ts`, `server/shared/middleware/csrf.ts`, `server/shared/middleware/rateLimit.ts`
- `server/app.ts` + `server/services/sessionService.ts` → dipecah ke `server/app/{app,routes}.ts` dan 10 modul domain (`users`, `auth`, `questions`, `packages`, `practice`, `sessions`, `answers`, `results`, `review`, `history`) dengan pemisahan repository, service, controller, routes, dan `index.ts`.
- `src/lib/api.ts` + `src/types/api.ts` → `src/shared/services/httpClient.ts`, `src/shared/types/domain.ts`, `src/shared/utils/formatters.ts`, dan service/type spesifik di masing-masing fitur (`authApi`, `packagesApi`, `examApi`, `reviewApi`, `historyApi`).
- `src/pages/DashboardPage.tsx` → `features/dashboard/pages/DashboardPage.tsx`, `features/packages/components/SimulationPackageCard.tsx`, `features/practice/components/PracticeSection.tsx`.
- `src/pages/ExamPage.tsx` → `features/exam/pages/ExamPage.tsx`, `hooks/useExamSession.ts`, `hooks/useServerTimer.ts`, `components/{ExamHeader,QuestionView,NavigationGrid,FinishConfirmModal}.tsx`.
- `src/pages/ResultReviewPage.tsx` → `features/results/{pages/ResultPage.tsx,components/ScoreSummaryPanel.tsx}` dan `features/review/{components/*,hooks/*,services/*}`.
- `src/pages/HistoryPage.tsx` → `features/history/{pages/HistoryPage.tsx,components/*,hooks/useHistory.ts,services/historyApi.ts}`.

### File Diubah
- `server.ts`, `src/App.tsx`, `src/main.tsx`, `tests/skd.test.ts`

### File Baru
- `tests/architecture.test.ts` (verifikasi otomatis batas modul dan dependensi)
- `docs/architecture.md`, `docs/module-boundaries.md`, `docs/refactoring-report.md`

### File Lama Dihapus (setelah verifikasi 0 referensi)
- `server/app.ts`, `server/auth.ts`, `server/db.ts`, `server/policy.ts`, `server/seed/`, `server/services/`
- `src/components/`, `src/context/`, `src/lib/`, `src/pages/`, `src/types/`, `src/index.css`

---

## 4. Preservasi Perilaku & Kontrak

- **Skema database SQLite**: 100% tidak berubah (seluruh nama tabel, kolom, constraint, dan indeks tetap sama).
- **API Endpoint & Payload**: 100% tidak berubah (`/api/policy`, `/api/auth/*`, `/api/packages`, `/api/sessions/*`, `/images/questions/:filename`).
- **Route Frontend**: 100% tidak berubah (`/`, `/masuk`, `/ujian/:id`, `/hasil/:id`, `/pembahasan/:id`, `/riwayat`).
- **Aturan Bisnis & Keamanan**: Skor TWK/TIU/TKP, passing grade 65/80/166, isolasi kunci jawaban sesi aktif, timer server, cookie `HttpOnly`, CSRF check, rate limiting, dan isolasi riwayat akun/tamu tetap identik.

---

## 5. Hasil Verifikasi & Testing

Seluruh pemeriksaan berikut dijalankan setelah refactoring selesai:

- `npm test` (`tsx --test tests/*.test.ts`): **12/12 test lulus** (2 suite: 7 test unit/integrasi backend & 5 test boundary arsitektur + utilitas shared).
- `npm run lint` (`tsc --noEmit`): **Lulus tanpa error**.
- `npm run build` (`vite build`): **Build produksi berhasil**.

---

## 6. Technical Debt & Rekomendasi Lanjutan

- **Code splitting frontend**: Bundle produksi utama dapat dipecah dengan `React.lazy()` pada halaman `/ujian/:id`, `/hasil/:id`, dan `/riwayat` agar muatan awal semakin ringan.
- **Component/E2E browser tests**: Tambahkan test browser otomatis (mis. Playwright) untuk memverifikasi interaksi visual desktop dan mobile pada alur kritis secara berkala di CI.
- **Verifikasi regulasi resmi**: Setelah dokumen penetapan resmi SKD CPNS 2026 diterbitkan pemerintah/BKN, perbarui `verifiedAt` dan nilai pada `server/shared/constants/policy.ts` sebagai satu-satunya sumber konfigurasi.
