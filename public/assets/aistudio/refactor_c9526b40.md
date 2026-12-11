# TASK: Refactor Existing Application to Feature-Based Modular Architecture

## Role

Bertindak sebagai Senior Software Architect dan Senior Full-Stack Engineer yang berpengalaman dalam refactoring aplikasi production, Feature-Based Architecture, Modular Monolith, Clean Code, dan Separation of Concerns.

## Context

Saya memiliki aplikasi web Latihan SKD CPNS 2026 yang seluruh fitur utamanya sudah selesai dibangun.

Tech stack saat ini:

**Frontend**
- React.js
- Vite
- React Router
- Tailwind CSS

**Backend**
- Node.js
- Express.js

**Database**
- SQLite
- better-sqlite3

Fitur aplikasi yang sudah tersedia meliputi:

1. Guest Mode dan autentikasi pengguna.
2. Dashboard.
3. Pemilihan paket simulasi CAT.
4. Latihan berdasarkan subtes dan submateri TWK, TIU, dan TKP.
5. Memulai dan melanjutkan sesi ujian.
6. Timer ujian berbasis waktu server.
7. Pengerjaan soal dan navigasi nomor soal.
8. Penyimpanan jawaban.
9. Penyelesaian ujian dan kalkulasi skor.
10. Halaman hasil ujian.
11. Review dan pembahasan soal.
12. Riwayat ujian.

**Kondisi penting:** Semua fitur sudah dibangun dan harus tetap berfungsi sebagaimana mestinya. Tugas ini adalah refactoring arsitektur, bukan membangun ulang aplikasi.

## Main Objective

Ubah struktur aplikasi yang sekarang menjadi **Feature-Based Modular Architecture (Modular Monolith)**.

Tujuan perubahan:

- Setiap fitur memiliki folder dan tanggung jawab masing-masing.
- Kode antarfitur tidak saling bercampur.
- Business logic dipisahkan dari UI dan infrastructure.
- Komponen yang digunakan bersama dikelola melalui shared module.
- Dependency antarfitur dibuat jelas dan terkontrol.
- Struktur mudah dikembangkan, diuji, dipelihara, dan dipahami developer lain.
- Mengurangi duplikasi kode dan ketergantungan yang tidak perlu.

Jangan mengubah teknologi utama aplikasi dan jangan mengimplementasikan microservices.

---

## PHASE 1 — Existing Codebase Audit

Sebelum mengubah kode, lakukan audit menyeluruh terhadap proyek.

Periksa:

1. Struktur folder frontend dan backend.
2. Seluruh halaman dan fitur yang tersedia.
3. React components dan hooks.
4. Routing.
5. API endpoints.
6. Controllers, services, dan middleware.
7. Database schema dan query.
8. Authentication dan authorization.
9. State management.
10. Utility, helper, dan konfigurasi.
11. Ketergantungan antarfile dan antarfitur.

Identifikasi:

- File yang memiliki terlalu banyak tanggung jawab.
- Business logic yang tercampur dengan UI.
- Komponen yang digunakan oleh banyak fitur.
- Duplikasi logic.
- Circular dependencies.
- Modul yang terlalu bergantung pada modul lain.
- File yang sulit diuji atau dipelihara.

Buat laporan audit sebelum melakukan perubahan.

**Jangan langsung memindahkan file sebelum memahami dependency dan tanggung jawabnya.**

## PHASE 2 — Establish Baseline

Sebelum refactoring:

1. Jalankan aplikasi.
2. Jalankan test yang tersedia.
3. Jalankan lint.
4. Jalankan typecheck jika tersedia.
5. Jalankan build frontend dan backend.
6. Catat error yang sudah ada sebelum refactoring.
7. Dokumentasikan alur utama setiap fitur.

Buat baseline agar dapat membedakan error lama dengan regresi akibat refactoring.

Jika test belum tersedia, buat test karakterisasi untuk business logic penting sebelum memindahkan implementasinya.

Jangan mengklaim pemeriksaan berhasil jika belum benar-benar dijalankan.

## PHASE 3 — Define Target Architecture

Gunakan Feature-Based Modular Architecture dengan pendekatan Modular Monolith.

### A. Target Frontend Structure

Gunakan struktur berikut sebagai target konseptual. Sesuaikan dengan kondisi codebase dan jangan membuat folder kosong tanpa kebutuhan.

```text
frontend/
└── src/
    ├── app/
    │   ├── router/
    │   ├── providers/
    │   ├── layouts/
    │   └── config/
    │
    ├── features/
    │   ├── auth/
    │   │   ├── components/
    │   │   ├── hooks/
    │   │   ├── pages/
    │   │   ├── services/
    │   │   ├── schemas/
    │   │   └── index.js
    │   │
    │   ├── dashboard/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   └── index.js
    │   │
    │   ├── packages/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   ├── services/
    │   │   └── index.js
    │   │
    │   ├── practice/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   ├── services/
    │   │   └── index.js
    │   │
    │   ├── exam/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   ├── services/
    │   │   ├── utils/
    │   │   └── index.js
    │   │
    │   ├── results/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   ├── services/
    │   │   └── index.js
    │   │
    │   ├── review/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── hooks/
    │   │   ├── services/
    │   │   └── index.js
    │   │
    │   └── history/
    │       ├── components/
    │       ├── pages/
    │       ├── hooks/
    │       ├── services/
    │       └── index.js
    │
    ├── shared/
    │   ├── components/
    │   ├── hooks/
    │   ├── utils/
    │   ├── constants/
    │   ├── services/
    │   └── styles/
    │
    └── assets/
```

### B. Target Backend Structure

```text
backend/
└── src/
    ├── app/
    │   ├── app.js
    │   ├── server.js
    │   ├── routes.js
    │   └── config/
    │
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.routes.js
    │   │   ├── auth.controller.js
    │   │   ├── auth.service.js
    │   │   ├── auth.repository.js
    │   │   ├── auth.validation.js
    │   │   └── index.js
    │   │
    │   ├── users/
    │   ├── packages/
    │   ├── questions/
    │   ├── practice/
    │   ├── sessions/
    │   ├── answers/
    │   ├── results/
    │   ├── review/
    │   └── history/
    │
    ├── shared/
    │   ├── middleware/
    │   ├── errors/
    │   ├── utils/
    │   ├── constants/
    │   └── validators/
    │
    ├── infrastructure/
    │   ├── database/
    │   │   ├── connection.js
    │   │   ├── migrations/
    │   │   └── seeds/
    │   └── logger/
    │
    └── index.js
```

Catatan:
- Struktur di atas merupakan panduan, bukan aturan untuk memecah setiap file secara mekanis.
- Modul boleh memiliki subfolder sesuai kebutuhan nyata.
- Jangan membuat abstraksi yang tidak memberikan manfaat.
- Pertahankan pemisahan frontend dan backend yang sudah digunakan proyek.

## PHASE 4 — Define Module Responsibilities

Pastikan setiap fitur memiliki tanggung jawab yang jelas.

| Module | Responsibility |
|---|---|
| auth | Login, register, logout, guest identity |
| dashboard | Ringkasan dan navigasi utama |
| packages | Daftar dan detail paket soal |
| practice | Pemilihan latihan berdasarkan subtes dan submateri |
| exam | Proses pengerjaan ujian, timer, navigasi soal |
| sessions | Lifecycle dan status sesi ujian di backend |
| answers | Penyimpanan dan pengambilan jawaban |
| results | Perhitungan dan penyajian hasil |
| review | Pembahasan dan filter soal |
| history | Riwayat ujian pengguna |

Jangan mencampur business logic satu fitur ke dalam fitur lain tanpa alasan yang jelas.

Jika satu business capability dimiliki satu modul, modul lain harus mengaksesnya melalui public interface yang disediakan modul tersebut.

## PHASE 5 — Define Dependency Rules

Terapkan aturan dependency berikut:

1. `app` bertugas menghubungkan modul, provider, konfigurasi, dan routing.
2. `features` hanya mengakses public interface modul lain.
3. `shared` tidak boleh mengimpor kode dari `features`.
4. Modul tidak boleh mengimpor file internal modul lain secara langsung.
5. Hindari circular dependency.
6. Business logic tidak boleh bergantung langsung pada komponen UI.
7. Database access tidak boleh dilakukan langsung dari controller.
8. Controller bertugas menangani HTTP request dan response.
9. Service bertugas menangani business logic.
10. Repository bertugas menangani akses data.
11. Infrastruktur seperti database, logger, dan konfigurasi dikelola secara terpisah.

Gunakan dependency injection hanya ketika memang membantu mengurangi coupling dan mempermudah testing. Jangan membuat dependency injection framework sendiri tanpa kebutuhan.

## PHASE 6 — Incremental Migration

Lakukan migrasi secara bertahap.

Urutan yang disarankan:

1. Siapkan struktur `app`, `shared`, `features`, dan `modules`.
2. Pindahkan shared utilities dan komponen yang benar-benar digunakan bersama.
3. Refactor authentication.
4. Refactor dashboard dan packages.
5. Refactor practice.
6. Refactor exam dan sessions.
7. Refactor answers.
8. Refactor results dan review.
9. Refactor history.
10. Rapikan routing dan integrasi antarfitur.
11. Hapus file lama yang sudah tidak digunakan setelah seluruh referensinya dipastikan aman.

Untuk setiap modul:

- Identifikasi file sumber.
- Identifikasi seluruh dependency.
- Pindahkan kode dengan perubahan seminimal mungkin.
- Perbarui import dan export.
- Pastikan public interface modul jelas.
- Jalankan test modul.
- Jalankan test integrasi.
- Periksa apakah ada regresi.

Jangan melakukan seluruh migrasi dalam satu perubahan besar yang sulit ditelusuri.

## PHASE 7 — Preserve Existing Behavior

Ini merupakan persyaratan paling penting.

Semua fitur yang sudah berjalan harus tetap bekerja.

Jangan mengubah:

- Tampilan UI tanpa kebutuhan teknis yang jelas.
- Alur navigasi pengguna.
- URL dan route yang sudah digunakan.
- API endpoint dan HTTP method.
- Request dan response contract.
- Database schema.
- Nama tabel dan kolom.
- Mekanisme autentikasi.
- Perhitungan skor TWK, TIU, dan TKP.
- Aturan passing grade.
- Mekanisme timer server.
- Perilaku penyimpanan jawaban.
- Mekanisme auto-submit.
- Perilaku review dan history.

Jangan mengubah business rules hanya karena ingin menyesuaikan struktur arsitektur.

Jika perubahan contract atau database benar-benar diperlukan, berhenti dan jelaskan alasannya. Jangan melakukan perubahan diam-diam.

## PHASE 8 — Testing and Verification

Setelah setiap modul selesai direfactor, jalankan pemeriksaan.

### Frontend
- Build.
- Lint.
- Typecheck jika tersedia.
- Unit tests.
- Component tests jika tersedia.
- Browser tests untuk alur utama.

### Backend
- Build atau syntax validation sesuai konfigurasi.
- Lint.
- Unit tests.
- Integration tests.
- API contract tests.
- Database tests.

### Critical User Flows

Verifikasi minimal alur berikut:

1. Pengguna membuka aplikasi sebagai guest.
2. Pengguna memilih paket simulasi.
3. Pengguna memulai ujian.
4. Timer berjalan berdasarkan waktu server.
5. Pengguna menjawab dan menyimpan soal.
6. Pengguna melakukan refresh dan progres tetap tersedia.
7. Pengguna menyelesaikan ujian.
8. Backend menghitung skor dengan benar.
9. Pengguna melihat hasil ujian.
10. Pengguna membuka review dan pembahasan.
11. Pengguna membuka riwayat ujian.
12. Login dan logout tetap berjalan.

Pastikan endpoint selama ujian berlangsung tetap tidak membocorkan score, kunci jawaban, atau explanation.

## PHASE 9 — Definition of Done

Refactoring dianggap selesai apabila:

- [ ] Semua fitur lama tetap tersedia.
- [ ] Semua route lama tetap bekerja.
- [ ] API contract tidak berubah tanpa persetujuan.
- [ ] Database tidak berubah tanpa persetujuan.
- [ ] Frontend menggunakan struktur feature-based.
- [ ] Backend menggunakan struktur modular berdasarkan domain.
- [ ] Shared code tidak bergantung pada fitur tertentu.
- [ ] Modul memiliki public interface yang jelas.
- [ ] Tidak ada circular dependency baru.
- [ ] Tidak ada import yang mengarah ke file internal modul lain secara sembarangan.
- [ ] Tidak ada file lama yang masih digunakan secara tidak sengaja.
- [ ] Test yang tersedia berhasil.
- [ ] Build dan lint berhasil.
- [ ] Critical user flows berhasil diverifikasi.
- [ ] Dokumentasi struktur arsitektur diperbarui.

## PHASE 10 — Documentation and Final Report

Setelah selesai, buat dokumentasi:

1. `docs/architecture.md`
   - Gambaran arsitektur baru.
   - Tanggung jawab setiap modul.
   - Aturan dependency.
   - Alur komunikasi antarfitur.

2. `docs/module-boundaries.md`
   - Public interface setiap modul.
   - Modul yang boleh berkomunikasi.
   - Aturan import dan dependency.

3. `docs/refactoring-report.md`
   - Struktur sebelum dan sesudah.
   - File yang dipindahkan.
   - File yang diubah.
   - Masalah yang ditemukan.
   - Test yang dijalankan dan hasil aktual.
   - Technical debt yang masih tersisa.

Berikan laporan akhir dengan format:

- Audit awal.
- Arsitektur lama.
- Arsitektur baru.
- Daftar modul yang berhasil dimigrasikan.
- Daftar file penting yang berubah.
- Hasil testing.
- Masalah yang belum terselesaikan.
- Rekomendasi lanjutan.

---

## AGENT EXECUTION RULES

### ALWAYS DO
- Audit sebelum melakukan perubahan.
- Pahami seluruh dependency sebelum memindahkan file.
- Migrasikan secara bertahap.
- Pertahankan behavior dan kontrak aplikasi.
- Jalankan test setelah setiap tahap.
- Gunakan pola yang konsisten.
- Dokumentasikan keputusan arsitektur.

### ASK FIRST
Minta persetujuan sebelum:
- Mengubah database schema.
- Mengubah API contract.
- Menghapus fitur.
- Mengubah business rules.
- Mengganti library atau framework.
- Mengubah desain UI secara signifikan.
- Melakukan migrasi data.

### NEVER DO
- Jangan membangun ulang aplikasi dari nol.
- Jangan menghapus kode hanya karena terlihat tidak digunakan sebelum memeriksa seluruh referensinya.
- Jangan memindahkan semua file secara membabi buta.
- Jangan membuat microservices.
- Jangan membuat abstraksi berlebihan.
- Jangan menggandakan business logic.
- Jangan menyatakan test berhasil jika tidak dijalankan.
- Jangan meninggalkan aplikasi dalam keadaan tidak bisa dijalankan.

## FINAL INSTRUCTION

Mulai dari PHASE 1 dan lanjutkan secara berurutan.

Pada tahap pertama, hanya lakukan audit, dokumentasikan kondisi saat ini, identifikasi risiko, dan ajukan target struktur final.

Setelah audit, berikan rencana migrasi yang terperinci. Lanjutkan implementasi secara bertahap dengan tetap mematuhi semua batasan di atas.

Prioritas tertinggi adalah:

**Preserve Existing Functionality > Safe Migration > Clear Module Boundaries > Maintainability > Code Optimization.**

Hasil akhir harus berupa aplikasi yang memiliki arsitektur Feature-Based Modular yang konsisten, bukan sekadar proyek lama yang file-filenya dipindahkan ke folder baru.