Berikut adalah dokumen PRD lengkap untuk proyek aplikasi latihan SKD CPNS 2026. Kamu dapat menyimpannya sebagai `tasks/prd-latihan-skd-cpns-2026.md`.

---

<!--
PRD revision: v2
Status: Draft — requires product-owner review
Updated: 2026-12-11
Basis: Original user-provided PRD + community PRD skill patterns
-->

> **Status:** Draft — perlu persetujuan pemilik produk  
> **Versi:** 2.0  
> **Tanggal revisi:** 2026-12-11  
> **Tipe dokumen:** Greenfield product PRD  
> **Audiens:** Product owner, developer, QA, dan AI coding agents  
> **Prinsip:** Requirement yang belum diverifikasi ditandai sebagai asumsi/open question; jangan menganggapnya sebagai ketentuan resmi.

# PRD: Aplikasi Web Latihan SKD CPNS 2026 (Jalur Umum)

## 1. Introduction / Overview

Aplikasi web latihan Seleksi Kompetensi Dasar (SKD) CPNS 2026 dirancang untuk membantu calon peserta Jalur Umum berlatih melalui simulasi bergaya CAT, latihan per subtes/submateri, evaluasi hasil, dan pembahasan. Angka jumlah soal, durasi, passing grade, nomenklatur materi, serta rujukan regulasi yang disebut dalam dokumen ini merupakan **konfigurasi target produk dari PRD awal** dan wajib diverifikasi terhadap dokumen resmi pemerintah/BKN yang berlaku sebelum bank soal dipublikasikan. PRD ini tidak menyatakan bahwa KepmenPANRB Nomor 674 Tahun 2026 atau angka-angka tersebut telah diverifikasi.

Aplikasi ini dibangun menggunakan **React.js** (frontend), **Express.js** (backend), dan **SQLite** (database). Pengguna dapat langsung berlatih melalui **Mode Tamu (Guest)** tanpa harus mendaftar, atau membuat akun opsional untuk menyimpan riwayat ujian secara permanen. Aplikasi menyediakan dua mode utama: **Simulasi CAT Penuh** (110 soal, 100 menit) dan **Mode Latihan per Subtes/Submateri**, dilengkapi penilaian *passing grade* otomatis, pembahasan soal, filter *review*, serta tampilan responsif untuk desktop dan mobile.

---

## 2. Goals

* Menyediakan simulasi ujian yang menyerupai alur resmi CAT BKN (110 soal, 100 menit, tombol *Simpan & Lanjutkan*, *Lewatkan Soal Ini*, dan navigasi grid 1–110).
* Menerapkan kisi-kisi dan sistem penilaian resmi SKD CPNS 2026 khusus **Jalur Umum** (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166).
* Memungkinkan pengguna langsung mencoba latihan tanpa hambatan registrasi (*Guest Mode*), dengan opsi login untuk menyimpan riwayat.
* Menyediakan evaluasi hasil yang cepat dan mudah dipelajari melalui filter pembahasan (Salah, Kosong, Poin TKP < 5) dan daftar riwayat ujian.
* Memastikan antarmuka responsif dan nyaman digunakan di layar desktop maupun perangkat mobile.

---

## 3. User Stories

### US-001: Setup Database SQLite dan Skrip Seed Bank Soal 2026

**Description:** As a developer, I want to initialize the SQLite database schema and seed script so that the application has structured tables and sample SKD 2026 questions ready for testing.

**Acceptance Criteria:**

* [ ] Skema SQLite mencakup tabel `users`, `packages`, `questions`, `options`, `exam_sessions`, dan `user_answers` (tanpa kolom `formation_type`).
* [ ] Tabel `options` memiliki kolom `score` bertipe integer (`5`/`0` untuk TWK & TIU, `1`–`5` untuk TKP).
* [ ] Skrip *seed* JSON/SQL berhasil mengisi minimal 1 paket Simulasi CAT dan paket latihan yang mencakup submateri baru 2026 (termasuk *Empat Konsensus Kebangsaan*, *Penalaran Induktif*, *Penalaran Matriks* dengan referensi gambar/SVG, dan *Adaptasi TIK*).
* [ ] Skrip *seed* bersifat idempoten (aman dijalankan ulang tanpa menduplikasi data).
* [ ] Typecheck/lint passes.

### US-002: Mode Tamu (Guest) dan Autentikasi Opsional

**Description:** As a user, I want to start practicing immediately as a guest or optionally register/login so that I can try the app without friction and save my history when needed.

**Acceptance Criteria:**

* [ ] Pengguna dapat mengakses Dashboard dan memulai ujian tanpa login menggunakan identitas guest yang dibuat server dan dikirim melalui cookie `HttpOnly`, `Secure` (di production), dan `SameSite`; token mentah tidak disimpan di `localStorage`.
* [ ] Tersedia halaman Register dan Login (email + password dengan *hashing* `bcrypt` dan JWT).
* [ ] Pengguna yang login dapat melihat riwayat ujian yang terikat pada akunnya.
* [ ] Logout menghapus cookie/sesi autentikasi dan mengembalikan pengguna ke Mode Tamu; riwayat guest yang sudah ada tidak boleh terhapus.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

### US-003: Dashboard Pemilihan Paket & Mode Latihan

**Description:** As a user, I want to choose between Full CAT Simulation and Subtest/Subtopic Practice on the dashboard so that I can tailor my study session.

**Acceptance Criteria:**

* [ ] Dashboard menampilkan dua tab/bagian utama: **Simulasi CAT Penuh** (110 soal, 100 menit) dan **Latihan per Subtes/Submateri** (TWK, TIU, TKP).
* [ ] Pada Mode Latihan, pengguna dapat memfilter berdasarkan subtes dan submateri (misal: TIU → Penalaran Matriks).
* [ ] Mengklik paket menampilkan halaman/modal Pra-Ujian berisi ringkasan jumlah soal, durasi, aturan *passing grade* Jalur Umum (TWK 65, TIU 80, TKP 166), dan tombol **Mulai Ujian**.
* [ ] Tata letak rapi dan responsif pada ukuran layar desktop maupun mobile.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

### US-004: Memulai Sesi Ujian & Sinkronisasi Timer Server

**Description:** As a user, I want my exam timer and session state to be managed by the server so that refreshing the browser does not reset my time or lose my progress.

**Acceptance Criteria:**

* [ ] `POST /api/sessions/start` membuat baris baru di `exam_sessions` dengan `started_at`, `expires_at` (`started_at + durasi`), dan status `IN_PROGRESS`.
* [ ] `GET /api/sessions/:id` mengembalikan daftar soal (tanpa `score` dan `explanation`), jawaban tersimpan, dan sisa waktu berdasarkan waktu server.
* [ ] Jika browser di-*refresh*, *countdown timer* tetap melanjutkan sisa waktu yang akurat dan jawaban sebelumnya tetap tampil.
* [ ] Jika waktu habis (`00:00:00`), aplikasi otomatis memanggil `POST /api/sessions/:id/finish` dan mengarahkan pengguna ke halaman hasil.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

### US-005: Layar Pengerjaan Soal CAT BKN

**Description:** As a user, I want to answer questions using the authentic CAT BKN workflow so that I get used to the real exam interface.

**Acceptance Criteria:**

* [ ] Menampilkan *header* berisi *countdown timer*, jumlah soal **Sudah Dijawab** vs **Belum Dijawab**, label subtes/submateri aktif, dan tombol **Selesai Ujian**.
* [ ] Area soal menampilkan nomor soal, teks soal, gambar/SVG (jika ada untuk soal figural), dan 5 opsi (`A`–`E`).
* [ ] Tombol **Simpan dan Lanjutkan** mengirim jawaban ke `POST /api/sessions/:id/answer`, menyimpan ke SQLite (*UPSERT*), lalu otomatis berpindah ke nomor berikutnya.
* [ ] Tombol **Lewatkan Soal Ini** berpindah ke nomor berikutnya tanpa menyimpan pilihan saat ini.
* [ ] Grid navigasi nomor soal (1–110 untuk simulasi) menampilkan warna **Merah** (belum dijawab), **Hijau + huruf jawaban** (sudah dijawab), dan penanda soal aktif.
* [ ] Pada layar mobile, grid navigasi dapat dibuka/tutup (*collapsible drawer/modal*) agar tidak menutupi teks soal.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

### US-006: Konfirmasi Selesai Ujian & Perhitungan Skor Otomatis

**Description:** As a user, I want to finish the exam and immediately see my TWK, TIU, TKP scores and pass/fail status so that I know whether I met the 2026 passing grade.

**Acceptance Criteria:**

* [ ] Mengklik **Selesai Ujian** memunculkan modal konfirmasi yang menampilkan jumlah soal yang masih kosong (jika ada).
* [ ] `POST /api/sessions/:id/finish` mengunci sesi (`status = FINISHED`), menghitung skor masing-masing subtes dengan menjumlahkan `options.score` dari jawaban tersimpan.
* [ ] Status kelulusan (`is_passed`) bernilai `true` hanya jika `score_twk >= 65` AND `score_tiu >= 80` AND `score_tkp >= 166` (untuk Mode Simulasi).
* [ ] Halaman hasil menampilkan kartu skor TWK, TIU, TKP, total kumulatif, *progress bar* terhadap batas *passing grade*, dan badge **LULUS** atau **TIDAK LULUS**.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

### US-007: Halaman Pembahasan & Filter Review Soal

**Description:** As a user, I want to review my answers with explanations and filter by wrong, unanswered, or low-scoring TKP questions so that I can learn from my mistakes efficiently.

**Acceptance Criteria:**

* [ ] `GET /api/sessions/:id/review` hanya dapat diakses jika sesi berstatus `FINISHED`, dan mengembalikan soal, opsi beserta `score` tiap opsi, jawaban pengguna, dan `explanation`.
* [ ] Pengguna dapat memfilter daftar soal berdasarkan: **Semua**, **Salah** (TWK/TIU skor 0), **Kosong**, dan **Poin TKP < 5**.
* [ ] Pada soal TWK & TIU, antarmuka menandai jawaban pengguna dan kunci jawaban yang benar (skor 5).
* [ ] Pada soal TKP, antarmuka menampilkan bobot poin (`1` s.d. `5`) di samping masing-masing opsi `A`–`E`.
* [ ] Teks pembahasan ditampilkan jelas di bawah opsi.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

### US-008: Daftar Riwayat Ujian

**Description:** As a user, I want to view a list of my past simulation and practice sessions so that I can track my progress and reopen past reviews.

**Acceptance Criteria:**

* [ ] Halaman Riwayat menampilkan tabel/daftar sesi selesai berisi: tanggal, nama paket/mode, skor TWK/TIU/TKP, total skor, status kelulusan, dan tombol **Lihat Pembahasan**.
* [ ] Riwayat menampilkan sesi milik pengguna yang login, atau sesi berdasarkan `guest_token` untuk pengguna tamu.
* [ ] Mengklik **Lihat Pembahasan** membuka kembali halaman *review* untuk sesi tersebut.
* [ ] Typecheck/lint passes.
* [ ] Verify in browser using dev-browser skill.

---

## 4. Functional Requirements

* **FR-1 (Aturan Ujian 2026 Jalur Umum):** Mode Simulasi CAT Penuh wajib terdiri dari 110 soal (TWK: 30, TIU: 35, TKP: 45) dengan durasi 100 menit dan *passing grade* tetap: TWK ≥ 65, TIU ≥ 80, TKP ≥ 166.
* **FR-2 (Mode Latihan Fleksibel):** Sistem harus menyediakan Mode Latihan yang memfilter soal berdasarkan subtes (TWK/TIU/TKP) atau submateri spesifik sesuai kisi-kisi KepmenPANRB 674/2026.
* **FR-3 (Akses Tamu & Login Opsional):** Sistem harus mengizinkan pengerjaan ujian tanpa login menggunakan guest identity yang dikelola server melalui cookie aman, serta menyediakan registrasi dan login opsional untuk penyimpanan riwayat berbasis akun.
* **FR-4 (Isolasi Kunci Jawaban):** Endpoint pengambilan soal selama sesi `IN_PROGRESS` tidak boleh mengirimkan `score`, indikator kebenaran opsi, maupun `explanation` ke klien.
* **FR-5 (Penyimpanan Inkremental):** Setiap klik tombol **Simpan dan Lanjutkan** harus langsung menyimpan atau memperbarui jawaban di database SQLite (*UPSERT* berdasarkan `session_id` dan `question_id`).
* **FR-6 (Navigasi CAT):** Grid navigasi harus membedakan status soal secara visual (Merah = belum dijawab, Hijau = sudah dijawab beserta huruf opsinya) dan memungkinkan lompat langsung ke nomor mana pun.
* **FR-7 (Auto-Submit):** Ketika waktu server (`expires_at`) tercapai, sistem harus otomatis mengunci sesi, menolak penyimpanan jawaban baru, dan menghitung skor akhir.
* **FR-8 (Perhitungan Skor Seragam):** Backend menghitung skor setiap subtes dengan menjumlahkan kolom `options.score` untuk seluruh `user_answers` pada sesi terkait.
* **FR-9 (Filter Pembahasan):** Halaman *review* harus menyediakan filter **Semua**, **Salah**, **Kosong**, dan **Poin TKP < 5**, serta menampilkan bobot `1–5` untuk seluruh opsi pada soal TKP.
* **FR-10 (Manajemen Bank Soal via Seed):** Penambahan dan pembaruan soal (termasuk path gambar/SVG lokal untuk TIU Figural) dilakukan melalui skrip *seed* JSON/SQL di backend.

---

## 5. Non-Goals (Out of Scope)

* **Tidak ada pilihan jalur formasi khusus** (*Cum Laude*, Diaspora, Disabilitas, Putra/Putri Papua, Daerah Tertinggal, Olahragawan).
* **Tidak ada halaman Admin CRUD atau fitur upload/import soal via UI web** (bank soal dikelola lewat skrip *seed*).
* **Tidak ada grafik tren nilai (chart) maupun analitik persentase akurasi per submateri** pada versi ini.
* **Tidak ada Mode Ulangi Soal Salah** secara otomatis.
* **Tidak ada fitur pembayaran, langganan, leaderboard nasional, atau sistem peringkat *tie-breaker* antar peserta.**
* **Tidak ada fitur *anti-cheat* browser** (seperti kunci layar penuh atau deteksi pindah tab).

---

## 6. Design Considerations

* **Responsif (Desktop & Mobile):**
* **Desktop:** Layout 2 kolom pada layar ujian — area soal di sebelah kiri (~70% lebar) dan panel grid navigasi nomor soal di sebelah kanan (~30% lebar), meniru tampilan CAT BKN.
* **Mobile:** Layout 1 kolom untuk area soal dengan *sticky header* (*timer* & progres) dan tombol *floating/drawer* untuk membuka grid navigasi nomor soal.


* **Keterbacaan Soal Figural:** Gambar atau SVG pada soal TIU (Serial, Analogi, Penalaran Matriks) harus memiliki ukuran responsif (`max-width: 100%`) dan kontras yang jelas pada latar terang.
* **Warna Status Navigasi:** Gunakan warna kontras tinggi — Merah untuk belum dijawab, Hijau untuk sudah dijawab, dan *border*/outline tebal untuk nomor yang sedang aktif.

---

## 7. Technical Considerations

* **Stack:**
* **Frontend:** React.js (Vite) + React Router + Tailwind CSS (disarankan untuk kecepatan pengembangan responsif).
* **Backend:** Node.js + Express.js.
* **Database:** SQLite menggunakan `better-sqlite3` (sinkron, cepat, dan mudah di-*setup* tanpa server DB terpisah).


* **Aset Gambar Soal:** Gambar/SVG untuk soal TIU Figural disimpan di folder statis backend (misal `public/images/questions/`) dan disajikan via `express.static`.
* **Validasi Waktu di Backend:** Endpoint `POST /api/sessions/:id/answer` harus memverifikasi `Date.now() <= session.expires_at` dan `session.status === 'IN_PROGRESS'` agar jawaban tidak bisa dikirim setelah waktu habis.
* **Keamanan Dasar:** Password di-hash menggunakan `bcrypt` dengan cost factor yang dikonfigurasi; autentikasi menggunakan cookie `HttpOnly`, `Secure` di production, dan `SameSite` (JWT hanya jika memang diperlukan); semua query SQL menggunakan *prepared statements*. Terapkan validasi input, rate limiting untuk login/register, CORS allowlist, proteksi CSRF yang sesuai dengan strategi cookie, dan jangan pernah mengirim kunci jawaban ke klien selama sesi berjalan.

---

## 8. Success Metrics

* Pengguna dapat memulai sesi simulasi atau latihan dari halaman utama dalam **kurang dari 3 klik** tanpa wajib login.
* Waktu respons penyimpanan jawaban per soal (`POST /api/sessions/:id/answer`) berada di bawah **200 ms** pada lingkungan lokal.
* 100% hasil perhitungan skor TWK, TIU, TKP, dan status kelulusan sesuai dengan aturan *passing grade* Jalur Umum (65 / 80 / 166).
* Tidak ada data jawaban yang hilang ketika pengguna melakukan *refresh* browser di tengah sesi ujian.

---

## 9. Open Questions

* **Mode Tamu** memutuskan untuk mendaftar/login setelah menyelesaikan ujian, riwayat ujian dari `guest_token` perlu otomatis dipindahkan (*merge*) ke akun baru tersebut?
* Mode Latihan per Subtes/Submateri berjalan tanpa batas waktu (*untimed*)?

---

## 10. Product Definition (Problem, Users, Value)

### 10.1 Problem Statement

Calon peserta SKD membutuhkan sarana latihan mandiri yang mudah diakses, membantu mereka memahami alur pengerjaan soal berbatas waktu, mengukur hasil per subtes, dan mempelajari kesalahan melalui pembahasan. Hambatan yang ingin dikurangi adalah kebutuhan registrasi sebelum mencoba, pengalaman latihan yang tidak konsisten, serta evaluasi yang tidak langsung menunjukkan bagian yang perlu dipelajari kembali.

### 10.2 Target Users

1. **Peserta/persiapan CPNS Jalur Umum:** ingin mencoba simulasi, latihan topik tertentu, dan memahami hasil.
2. **Pengguna guest:** ingin mencoba produk tanpa membuat akun; dapat memilih membuat akun kemudian untuk menyimpan/mengelola riwayat sesuai kebijakan produk.

Tidak termasuk admin/pengelola bank soal sebagai pengguna UI pada versi pertama; pengelolaan soal dilakukan melalui seed backend.

### 10.3 Value Proposition

- Mulai latihan tanpa registrasi.
- Pilih simulasi penuh atau latihan terarah.
- Jawaban tersimpan selama sesi dan dapat dipulihkan setelah refresh.
- Hasil dan pembahasan tersedia setelah sesi selesai.
- Antarmuka responsif untuk desktop dan mobile.

### 10.4 Product Principles

- **Practice first:** pengguna dapat mulai mencoba tanpa onboarding panjang.
- **Fair scoring:** perhitungan skor hanya dilakukan di backend dan memiliki test case.
- **No answer leakage:** kunci dan bobot skor tidak bocor sebelum sesi selesai.
- **Policy traceability:** konfigurasi ujian dan materi harus memiliki sumber resmi, tanggal verifikasi, dan versi.
- **Accessible UX:** status soal tidak dibedakan dengan warna saja; gunakan teks/ikon/label yang dapat dibaca.
- **Recoverable sessions:** refresh atau gangguan jaringan tidak boleh diam-diam menghapus jawaban yang sudah tersimpan.

---

## 11. Core Scope dan Prioritas Rilis

### 11.1 MVP (wajib untuk rilis pertama)

1. **Bank soal dan paket:** seed paket simulasi dan latihan dengan metadata subtes/submateri dan validasi kualitas konten.
2. **Guest dan akun opsional:** mulai sebagai guest, register/login, logout, dan isolasi kepemilikan riwayat.
3. **Pemilihan dan pengerjaan ujian:** dashboard, pra-ujian, timer server untuk simulasi, simpan jawaban, navigasi soal, dan penyelesaian sesi.
4. **Hasil dan review:** kalkulasi skor backend, status lulus khusus simulasi jika aturan telah diverifikasi, pembahasan dan filter.
5. **Riwayat:** daftar sesi selesai milik guest atau akun yang sedang aktif.

### 11.2 Setelah MVP (bukan komitmen rilis pertama)

- Grafik tren nilai dan analitik akurasi per submateri.
- Rekomendasi materi belajar otomatis.
- Pengulangan soal salah.
- Panel admin untuk mengelola bank soal.
- Pembayaran, leaderboard, dan fitur anti-cheat.

Daftar ini memperjelas prioritas; fitur di luar MVP tetap mengikuti bagian Non-Goals.

---

## 12. Domain Rules dan Definisi Data

### 12.1 Jenis Sesi

| Properti | Simulasi CAT Penuh | Latihan Subtes/Submateri |
|---|---|---|
| Jumlah soal | Target awal 110 (30/35/45) | Ditentukan paket/filter |
| Durasi | Target awal 100 menit | Belum diputuskan |
| Timer | Server-authoritative | Mengikuti keputusan open question |
| Passing grade | Target awal 65/80/166 | Tidak menampilkan status lulus simulasi kecuali ada aturan terpisah |
| Review | Setelah sesi selesai | Setelah sesi selesai |

Semua angka target di atas harus ditandai `policy_version` dan `verified_at` pada konfigurasi/paket. Jangan menanam angka regulasi di banyak tempat kode.

### 12.2 Status Sesi

Status minimum:
- `IN_PROGRESS`: sesi dapat menerima jawaban selama belum kedaluwarsa.
- `FINISHED`: sesi telah diselesaikan secara manual atau otomatis; tidak dapat diubah.
- `EXPIRED`: opsional sebagai status audit bila sistem perlu membedakan sesi yang kedaluwarsa sebelum proses finalisasi selesai. Jika dipakai, transisi dan dampaknya terhadap hasil harus konsisten.

Aturan:
- Sesi hanya boleh difinalisasi satu kali secara efektif (idempotent).
- Permintaan finish berulang mengembalikan hasil final yang sama, bukan menghitung sesi baru.
- Jawaban baru/ubah jawaban ditolak setelah sesi bukan `IN_PROGRESS` atau waktu kedaluwarsa.
- Waktu dan tanggal disimpan dalam UTC; UI menampilkan zona waktu lokal pengguna.

### 12.3 Model Data Minimum

Tabel awal `users`, `packages`, `questions`, `options`, `exam_sessions`, dan `user_answers` dipertahankan. Tambahkan kolom/constraint yang dibutuhkan:

- `packages`: `mode`, `duration_seconds` (nullable untuk untimed), `question_count`, `policy_version`, `is_active`.
- `questions`: `subject` (`TWK`/`TIU`/`TKP`), `topic`, `difficulty` (jika tersedia), `content`, `explanation`, `asset_path`, `source_reference`, `content_status`.
- `options`: `question_id`, `option_key` (`A`–`E`), `content`, `score`; unique `(question_id, option_key)`.
- `exam_sessions`: `user_id` nullable, `guest_id`/guest ownership reference, `package_id`, `status`, `started_at`, `expires_at`, `finished_at`, `score_twk`, `score_tiu`, `score_tkp`, `total_score`, `is_passed`, `policy_version`.
- `user_answers`: unique `(session_id, question_id)`, `selected_option_id` nullable bila mendukung jawaban kosong eksplisit, `answered_at`.

Constraint dan indeks minimum:
- Foreign key diaktifkan pada setiap koneksi SQLite.
- Unique constraint untuk mencegah opsi ganda dan jawaban ganda per soal/sesi.
- Index pada `exam_sessions(user_id, finished_at)`, `exam_sessions(guest_id, finished_at)`, `user_answers(session_id)`, dan relasi yang sering dicari.
- Seed harus stabil menggunakan ID/slug deterministik atau unique key; menjalankan seed berulang tidak boleh menggandakan paket/soal/opsi.
- Penghapusan akun/retensi data perlu kebijakan eksplisit sebelum produksi.

Catatan: nama kolom final dapat menyesuaikan implementasi, tetapi kontrak domain dan constraint di atas harus dipenuhi.

---

## 13. API Contracts dan Perilaku Sistem

Endpoint berikut melengkapi endpoint pada bagian User Stories. Bentuk payload final dapat didokumentasikan sebagai OpenAPI saat implementasi.

### 13.1 Session API

| Endpoint | Perilaku minimum |
|---|---|
| `POST /api/sessions/start` | Validasi paket, buat sesi, pilih/snapshot daftar soal, set waktu server, kembalikan session ID dan waktu kedaluwarsa |
| `GET /api/sessions/:id` | Verifikasi pemilik sesi; kembalikan soal tanpa skor/kunci/pembahasan, jawaban tersimpan, dan sisa waktu server |
| `PUT /api/sessions/:id/answers/:questionId` | Validasi sesi, kepemilikan soal, dan opsi; simpan/upsert jawaban |
| `POST /api/sessions/:id/finish` | Finalisasi idempotent, hitung skor di backend, kunci sesi |
| `GET /api/sessions/:id/review` | Hanya untuk pemilik sesi yang sudah final; berikan skor opsi dan pembahasan |
| `GET /api/sessions` | Daftar riwayat sesuai identitas akun/guest yang terautentikasi |

Jika endpoint `POST /api/sessions/:id/answer` dipertahankan dari PRD awal, kontrak dan perilakunya harus sama dengan endpoint upsert di atas; jangan membuat dua jalur penyimpanan dengan aturan berbeda.

### 13.2 Error Handling Minimum

- `400`: payload tidak valid atau opsi bukan milik soal.
- `401`: identitas tidak tersedia/tidak valid untuk endpoint yang membutuhkan sesi.
- `403` atau `404`: sesi bukan milik pengguna; pilih satu kebijakan untuk menghindari kebocoran keberadaan resource dan terapkan konsisten.
- `404`: paket/soal/sesi tidak ditemukan.
- `409`: sesi sudah selesai/kedaluwarsa atau konflik state.
- `429`: rate limit tercapai.
- `500`: error internal tanpa membocorkan stack trace atau rahasia ke klien.

Semua error API memiliki format konsisten, misalnya `{ "error": { "code": "...", "message": "..." } }`.

### 13.3 Jawaban dan Navigasi

- Klik **Simpan dan Lanjutkan** menyimpan pilihan yang sedang dipilih, lalu pindah ke soal berikutnya.
- Klik **Lewatkan Soal Ini** tidak menyimpan perubahan pilihan yang belum disimpan dan pindah ke soal berikutnya.
- Klik nomor pada grid hanya mengubah soal aktif; jawaban yang sebelumnya berhasil disimpan tetap terlihat.
- Bila request simpan gagal, jangan menampilkan status seolah-olah jawaban sudah tersimpan. Tampilkan pesan dan beri kesempatan retry.
- Tombol simpan dinonaktifkan sementara request berjalan untuk mencegah double-submit; backend tetap harus aman terhadap request duplikat.
- Saat jaringan terputus, tampilkan status koneksi dan jangan menganggap jawaban tersimpan sampai server mengonfirmasi.

---

## 14. Security, Privacy, dan Abuse Prevention

### 14.1 Authentication dan Guest Identity

- Jangan menyimpan bearer token atau guest secret mentah di `localStorage`.
- Guest identity dibuat server dengan token acak berentropi tinggi; simpan token di cookie `HttpOnly`, `SameSite`, dan `Secure` pada HTTPS.
- Jika token guest disimpan di database, simpan hash token, bukan token mentah.
- Cookie autentikasi akun mengikuti strategi yang sama; bila JWT digunakan, letakkan dalam cookie `HttpOnly`, bukan storage yang dapat dibaca JavaScript.
- Terapkan rate limit dan pesan login yang tidak mengungkap apakah email terdaftar.
- Password tidak pernah dikembalikan melalui API atau dicatat di log.

### 14.2 Authorization dan Data Isolation

- Semua endpoint sesi harus memverifikasi pemilik sesi di server.
- Guest A tidak boleh membaca/mengubah sesi Guest B.
- User A tidak boleh membaca/mengubah sesi User B.
- Perubahan identitas guest menjadi akun harus melalui alur klaim yang tervalidasi; perilaku merge belum diputuskan.
- Jangan mempercayai `user_id`, `guest_id`, skor, atau status yang dikirim klien.

### 14.3 Content Security

- Endpoint sesi berjalan tidak mengirim `score`, `is_correct`, jawaban benar, atau `explanation`.
- Validasi asset path agar tidak dapat digunakan untuk path traversal.
- Jika SVG digunakan, sanitasi dan sajikan dengan kebijakan aman; hindari SVG tak tepercaya yang dapat mengeksekusi script.
- Jangan memasukkan data pribadi atau token ke log aplikasi.

---

## 15. Testing Strategy dan Definition of Done

### 15.1 Unit Tests

Wajib mencakup:
- Perhitungan TWK/TIU: pilihan benar mendapat bobot sesuai konfigurasi; salah/kosong mendapat nol.
- Perhitungan TKP: skor opsi dijumlahkan sesuai bobot yang tersimpan.
- Status lulus simulasi: lulus hanya jika seluruh ambang batas tercapai; satu nilai di bawah ambang berarti tidak lulus.
- Mode latihan tidak salah diberi label lulus simulasi.
- Transisi status sesi dan aturan batas waktu.
- Seed idempotency dan constraint relasi.

### 15.2 Integration Tests

Wajib mencakup:
- Start session → fetch session → save answer → finish → review.
- Refresh/fetch ulang mengembalikan jawaban tersimpan dan sisa waktu yang dihitung server.
- Jawaban ditolak setelah sesi final atau kedaluwarsa.
- Finish berulang tidak menggandakan/mengubah hasil.
- Payload sesi aktif tidak mengandung kunci, skor opsi, atau pembahasan.
- Akses silang antar guest/user ditolak.
- Seed dua kali menghasilkan jumlah record yang sama.
- Paket kosong/nonaktif dan soal/opsi yang tidak valid ditolak dengan error terstruktur.

### 15.3 UI / Browser Tests

Wajib verifikasi desktop dan mobile:
- Dashboard, filter subtes/submateri, dan pra-ujian.
- Timer, indikator progres, grid navigasi, status aktif, status terjawab/kosong.
- Drawer grid pada mobile tidak menutupi area soal secara permanen.
- Loading, empty, error, offline, dan retry states.
- Hasil, pembahasan, filter review, dan riwayat.
- Register/login/logout dan tampilan guest.

Setiap User Story yang mengubah UI wajib memiliki verifikasi browser. Gunakan browser automation yang tersedia pada repo; jangan menandai verifikasi selesai jika belum benar-benar dijalankan.

### 15.4 Definition of Done (DoD)

Sebuah story dianggap selesai hanya jika:
- [ ] Semua Acceptance Criteria story terpenuhi.
- [ ] Unit dan integration tests yang relevan lulus.
- [ ] Typecheck dan lint lulus tanpa error baru.
- [ ] UI story telah diverifikasi pada desktop dan mobile.
- [ ] Tidak ada secret, token, atau kunci jawaban yang bocor ke client/log.
- [ ] API contract dan dokumentasi diperbarui jika ada perubahan endpoint.
- [ ] Tidak ada regresi pada alur guest, akun, sesi, hasil, dan review.
- [ ] Requirement yang terkait aturan resmi memiliki referensi sumber dan tanggal verifikasi.

Perintah verifikasi spesifik (`npm test`, `npm run typecheck`, `npm run lint`, dan browser test) harus disesuaikan dengan script aktual di `package.json`; jangan mengarang hasil eksekusi.

---

## 16. Dependency-Ordered Delivery Plan

Urutan implementasi yang disarankan:

| Urutan | Paket kerja | Dependency | Hasil yang dapat diverifikasi |
|---|---|---|---|
| 1 | Verifikasi sumber kebijakan dan definisi konten | Tidak ada | Dokumen aturan dan materi berversi |
| 2 | Skema DB, migration/init, seed, validasi bank soal | 1 | Database terisi dan seed idempotent |
| 3 | Guest identity, register/login, authorization | 2 | Identitas dan isolasi data teruji |
| 4 | Dashboard, paket, filter, pra-ujian | 2, 3 | User dapat memilih paket |
| 5 | Session lifecycle, timer server, answer API | 2, 3, 4 | Alur ujian end-to-end tersimpan |
| 6 | UI pengerjaan dan navigasi CAT | 5 | Simulasi dapat dikerjakan |
| 7 | Finalisasi dan kalkulasi skor | 5, 6 | Hasil konsisten dengan test cases |
| 8 | Review dan pembahasan | 7 | Pembahasan hanya tersedia setelah finalisasi |
| 9 | Riwayat dan regression suite | 3, 7, 8 | Riwayat guest/account terisolasi |
| 10 | Release readiness | Semua | DoD, smoke test, dan dokumentasi terpenuhi |

---

## 17. Boundaries untuk Developer dan AI Coding Agents

### Always Do

- Ikuti stack dan pola yang sudah disepakati dalam PRD.
- Tulis test untuk aturan skor, otorisasi, timer, dan transisi status.
- Gunakan prepared statements dan validasi input server-side.
- Pertahankan kompatibilitas API kecuali perubahan didokumentasikan.
- Jalankan lint, typecheck, dan test yang relevan.
- Jangan mengirim kunci jawaban selama sesi aktif.

### Ask First

- Mengubah jumlah soal, durasi, passing grade, struktur subtes, atau kisi-kisi.
- Menambah dependency utama atau mengganti stack.
- Mengubah strategi autentikasi, cookie, atau penyimpanan identitas.
- Mengubah kebijakan retensi, penghapusan, atau pemindahan riwayat guest.
- Menambahkan fitur di luar MVP atau mengubah Non-Goals.

### Never Do

- Mengklaim angka/kisi-kisi sebagai aturan resmi tanpa sumber primer yang terverifikasi.
- Mengirim jawaban benar, bobot skor, atau pembahasan sebelum sesi selesai.
- Mempercayai skor atau status kelulusan yang dihitung oleh browser.
- Mengizinkan akses lintas pemilik sesi.
- Menyimpan password, token mentah, atau secret di log/repository.
- Menghapus test atau menonaktifkan pemeriksaan keamanan untuk membuat build tampak lulus.

---

## 18. Assumptions, Risks, dan Open Questions

### 18.1 Assumptions (perlu dikonfirmasi)

- Produk versi pertama hanya melayani Jalur Umum.
- Tidak ada admin UI; bank soal dikelola lewat seed.
- Simulasi penuh dan latihan per subtes/submateri adalah dua mode inti.
- Nilai dan aturan yang tercantum di PRD awal adalah target konfigurasi produk, bukan klaim regulasi yang telah diverifikasi.
- Satu sesi menggunakan snapshot paket/soal agar perubahan bank soal setelah sesi dimulai tidak mengubah isi sesi yang sedang berlangsung.

### 18.2 Risks dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Aturan resmi 2026 berbeda dari konfigurasi PRD | Skor/latihan menyesatkan | Verifikasi sumber primer; versioning konfigurasi |
| Kunci jawaban bocor dari API | Integritas latihan turun | Pisahkan DTO sesi aktif dan review; test payload |
| Guest token dicuri/disalahgunakan | Riwayat dapat diakses pihak lain | Cookie HttpOnly, hash token, rotasi dan kontrol akses |
| Timer client tidak akurat | Durasi ujian tidak adil | Server sebagai sumber waktu tunggal |
| Jawaban hilang saat jaringan putus | Pengalaman pengguna buruk | Konfirmasi simpan, retry, idempotency, status koneksi |
| Konten soal tidak valid/duplikat | Kualitas latihan turun | Validasi seed, review editorial, sumber konten |
| SQLite tidak cocok untuk beban produksi tertentu | Bottleneck/locking | Tetapkan target concurrent users dan uji beban sebelum rilis |

### 18.3 Open Questions

1. **Kebijakan merge guest:** ketika guest mendaftar/login, apakah riwayat guest otomatis diklaim ke akun? Jika ya, apakah hanya sesi yang berasal dari cookie guest aktif dan bagaimana menangani akun yang sudah memiliki riwayat?
2. **Timer mode latihan:** apakah latihan per subtes/submateri tanpa batas waktu (`untimed`), atau durasinya dapat dipilih?
3. **Sumber aturan resmi:** dokumen primer mana yang menjadi sumber final untuk jumlah soal, durasi, passing grade, dan kisi-kisi SKD CPNS 2026? Siapa yang bertanggung jawab memperbaruinya ketika regulasi berubah?
4. **Kebijakan konten:** apakah seluruh soal merupakan konten original tim, berlisensi, atau bersumber dari referensi pihak ketiga? Bagaimana atribusi dan proses koreksinya?
5. **Target operasional:** berapa concurrent active sessions, target uptime, dan lingkungan deployment yang dituju untuk MVP?

---

## 19. Release Acceptance Checklist

Rilis MVP tidak boleh dinyatakan siap sebelum:
- [ ] Sumber resmi untuk konfigurasi ujian sudah diverifikasi dan dicatat.
- [ ] Minimal satu paket simulasi dan paket latihan telah lolos validasi konten.
- [ ] Guest dapat memulai dan menyelesaikan ujian tanpa registrasi.
- [ ] Register/login/logout berjalan dan data antar pengguna terisolasi.
- [ ] Timer simulasi tetap benar setelah refresh dan menggunakan waktu server.
- [ ] Jawaban tersimpan, dapat diubah sebelum finalisasi, dan ditolak setelah finalisasi/kedaluwarsa.
- [ ] Skor dan status lulus cocok dengan seluruh test case batas nilai.
- [ ] Kunci jawaban tidak ada pada response sesi aktif.
- [ ] Review hanya dapat dibuka pemilik sesi setelah sesi selesai.
- [ ] Riwayat guest dan akun tampil sesuai identitasnya.
- [ ] Browser test desktop/mobile, lint, typecheck, unit test, dan integration test lulus.
- [ ] Kebijakan privasi, retensi data, dan penghapusan akun ditetapkan sebelum penggunaan publik.

---

## 20. Research Basis dan Catatan Metodologi

Revisi PRD ini menerapkan pola yang ditemukan pada beberapa PRD skill komunitas yang tersedia secara publik:
- Gary Explains PRD Generator: struktur overview, goals, user stories, acceptance criteria yang dapat diverifikasi, functional requirements, non-goals, success metrics, dan open questions.
- Citadel PRD Skill: problem/users/core features, batasan MVP, keputusan teknis beserta alasan, architecture, end conditions yang dapat diuji, dan review sebelum implementasi.
- Claude Dev Workflow PRD Skill: acceptance criteria pola GIVEN-WHEN-THEN-VERIFY, blast-radius/risk analysis, testing strategy, regression safeguards, dan batasan Always Do / Ask First / Never Do.

Referensi:
- https://github.com/garyexplains/examples/tree/main/ralph/skills/prd
- https://github.com/SethGammon/Citadel/tree/main/skills/prd
- https://github.com/TYLANDER/claude-dev-workflow/blob/main/docs/tools/prd-skill.md

Dokumen ini adalah PRD draft untuk perencanaan. Ini bukan audit terhadap codebase yang sudah berjalan dan bukan bukti bahwa test, typecheck, lint, atau browser verification telah dieksekusi.

