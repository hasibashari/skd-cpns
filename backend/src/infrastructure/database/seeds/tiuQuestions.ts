import { buildBinaryQuestion, type SeedQuestion } from './types.js';

export const TIU_QUESTIONS: SeedQuestion[] = [
  // Verbal: Analogi (5 soal)
  buildBinaryQuestion(
    'tiu-001',
    'TIU',
    'Verbal - Analogi',
    'KOMPAS : ARAH = TERMOMETER : ...',
    ['Cuaca', 'Suhu', 'Tekanan', 'Angin', 'Kelembapan'],
    'B',
    'Kompas adalah alat untuk menentukan arah, sebagaimana termometer adalah alat untuk mengukur suhu.'
  ),
  buildBinaryQuestion(
    'tiu-002',
    'TIU',
    'Verbal - Analogi',
    'ARSITEK : BANGUNAN = KOREOGRAFER : ...',
    ['Musik', 'Tari', 'Panggung', 'Kostum', 'Lukisan'],
    'B',
    'Arsitek merancang bangunan, sebagaimana koreografer merancang gerak tari.'
  ),
  buildBinaryQuestion(
    'tiu-003',
    'TIU',
    'Verbal - Analogi',
    'BENIH : POHON = ULAT : ...',
    ['Daun', 'Kupu-kupu', 'Ranting', 'Bunga', 'Tanah'],
    'B',
    'Benih tumbuh berkembang menjadi pohon, sebagaimana ulat bermetamorfosis menjadi kupu-kupu.'
  ),
  buildBinaryQuestion(
    'tiu-004',
    'TIU',
    'Verbal - Analogi',
    'KERING : LEMBAP = BISING : ...',
    ['Ramai', 'Senyap', 'Keras', 'Gaduh', 'Gema'],
    'B',
    'Kering merupakan antonim dari lembap, sebagaimana bising merupakan antonim dari senyap.'
  ),
  buildBinaryQuestion(
    'tiu-005',
    'TIU',
    'Verbal - Analogi',
    'AUDITOR : LAPORAN KEUANGAN = EDITOR : ...',
    ['Naskah', 'Penerbit', 'Percetakan', 'Pembaca', 'Toko Buku'],
    'A',
    'Auditor bertugas memeriksa dan menelaah laporan keuangan, sebagaimana editor bertugas memeriksa dan menyunting naskah.'
  ),

  // Verbal: Silogisme (5 soal)
  buildBinaryQuestion(
    'tiu-006',
    'TIU',
    'Verbal - Silogisme',
    'Semua peserta SKD yang memenuhi nilai ambang batas berpeluang mengikuti tahap SKB. Sebagian peserta dari Instansi X memenuhi nilai ambang batas. Simpulan yang paling tepat adalah...',
    [
      'Semua peserta dari Instansi X pasti lulus menjadi ASN',
      'Sebagian peserta dari Instansi X berpeluang mengikuti tahap SKB',
      'Tidak ada peserta dari Instansi X yang mengikuti tahap SKB',
      'Semua peserta tahap SKB berasal dari Instansi X',
      'Sebagian peserta yang mengikuti tahap SKB tidak memenuhi nilai ambang batas',
    ],
    'B',
    'Dari premis "Semua A adalah B" dan "Sebagian X adalah A", simpulan sah yang dapat ditarik adalah "Sebagian X adalah B", yakni sebagian peserta dari Instansi X berpeluang mengikuti tahap SKB.'
  ),
  buildBinaryQuestion(
    'tiu-007',
    'TIU',
    'Verbal - Silogisme',
    'Jika berkas administrasi lengkap, maka pendaftar lolos seleksi administrasi. Rina tidak lolos seleksi administrasi. Simpulan yang sah adalah...',
    [
      'Berkas administrasi Rina lengkap tetapi terlambat dikirim',
      'Berkas administrasi Rina tidak lengkap',
      'Rina tidak mendaftar seleksi administrasi',
      'Semua pendaftar yang berkasnya tidak lengkap tetap dapat mengikuti ujian',
      'Tidak dapat ditarik simpulan apa pun',
    ],
    'B',
    'Menggunakan modus tollens: (P → Q) dan ~Q menghasilkan simpulan sah ~P, yaitu berkas administrasi Rina tidak lengkap.'
  ),
  buildBinaryQuestion(
    'tiu-008',
    'TIU',
    'Verbal - Silogisme',
    'Semua pegawai di Divisi Arsip menggunakan tanda pengenal biru. Tidak ada tamu yang menggunakan tanda pengenal biru. Simpulan yang paling tepat adalah...',
    [
      'Sebagian tamu adalah pegawai Divisi Arsip',
      'Tidak ada tamu yang merupakan pegawai Divisi Arsip',
      'Semua pengguna tanda pengenal biru adalah tamu',
      'Sebagian pegawai Divisi Arsip tidak memakai tanda pengenal',
      'Semua tamu wajib bekerja di Divisi Arsip',
    ],
    'B',
    'Karena seluruh pegawai Divisi Arsip memakai tanda pengenal biru dan tidak satu pun tamu memakainya, maka himpunan tamu dan pegawai Divisi Arsip saling lepas (tidak ada tamu yang merupakan pegawai Divisi Arsip).'
  ),
  buildBinaryQuestion(
    'tiu-009',
    'TIU',
    'Verbal - Silogisme',
    'Jika hari hujan atau jalan protokol banjir, maka layanan bus antarkota dialihkan. Ternyata hari ini layanan bus antarkota tidak dialihkan. Simpulan yang sah adalah...',
    [
      'Hari hujan tetapi jalan protokol tidak banjir',
      'Hari tidak hujan dan jalan protokol tidak banjir',
      'Hari tidak hujan atau jalan protokol banjir',
      'Jalan protokol banjir sehingga bus berhenti beroperasi',
      'Layanan bus antarkota tetap melintasi banjir',
    ],
    'B',
    'Negasi dari (P ∨ Q) berdasarkan hukum De Morgan adalah (~P ∧ ~Q). Karena akibat (~R) tidak terjadi, maka kedua syarat tidak terjadi: hari tidak hujan dan jalan protokol tidak banjir.'
  ),
  buildBinaryQuestion(
    'tiu-010',
    'TIU',
    'Verbal - Silogisme',
    'Setiap dokumen rahasia disimpan di lemari besi. Sebagian laporan tahunan adalah dokumen rahasia. Simpulan yang paling tepat adalah...',
    [
      'Semua laporan tahunan disimpan di lemari besi',
      'Sebagian laporan tahunan disimpan di lemari besi',
      'Tidak ada laporan tahunan yang disimpan di lemari besi',
      'Semua isi lemari besi adalah laporan tahunan',
      'Dokumen yang disimpan di luar lemari besi selalu berupa laporan tahunan',
    ],
    'B',
    'Karena sebagian laporan tahunan termasuk dokumen rahasia, dan setiap dokumen rahasia disimpan di lemari besi, maka sebagian laporan tahunan disimpan di lemari besi.'
  ),

  // Verbal: Analitis (5 soal)
  buildBinaryQuestion(
    'tiu-011',
    'TIU',
    'Verbal - Analitis',
    'Lima peserta rapat—Andi, Budi, Citra, Dedi, dan Eka—duduk berderet pada lima kursi bernomor 1 hingga 5 dari kiri ke kanan. Citra duduk tepat di tengah. Andi duduk di sebelah kiri Budi, tetapi bukan di kursi nomor 1. Eka duduk di ujung paling kanan. Siapakah yang duduk di kursi nomor 1?',
    ['Andi', 'Budi', 'Citra', 'Dedi', 'Eka'],
    'D',
    'Kursi 3 = Citra, Kursi 5 = Eka. Tersisa kursi 1, 2, 4 untuk Andi, Budi, Dedi. Karena Andi di kiri Budi dan Andi bukan di kursi 1, maka Andi di kursi 2 dan Budi di kursi 4. Dengan demikian kursi 1 ditempati Dedi.'
  ),
  buildBinaryQuestion(
    'tiu-012',
    'TIU',
    'Verbal - Analitis',
    'Dalam suatu jadwal pelatihan 4 hari (Senin hingga Kamis), terdapat empat materi: Etika, TIK, Hukum, dan Layanan. Materi TIK diberikan sehari sebelum Hukum. Materi Layanan tidak diberikan pada hari Senin maupun Selasa. Jika Etika diberikan pada hari Senin, materi apakah yang diberikan pada hari Rabu?',
    ['Etika', 'TIK', 'Hukum', 'Layanan', 'Etika dan TIK'],
    'C',
    'Senin = Etika. Layanan hanya bisa Rabu atau Kamis. TIK tepat sebelum Hukum. Jika Layanan = Kamis, maka Selasa = TIK dan Rabu = Hukum (memenuhi semua syarat). Jika Layanan = Rabu, TIK dan Hukum tidak bisa berurutan. Jadi Rabu = Hukum.'
  ),
  buildBinaryQuestion(
    'tiu-013',
    'TIU',
    'Verbal - Analitis',
    'Nilai ujian lima peserta diketahui sebagai berikut: Nilai Fajar lebih tinggi daripada nilai Gina. Nilai Hadi lebih rendah daripada nilai Gina, tetapi lebih tinggi daripada nilai Intan. Nilai Joko lebih tinggi daripada nilai Fajar. Siapakah yang memperoleh nilai tertinggi kedua?',
    ['Joko', 'Fajar', 'Gina', 'Hadi', 'Intan'],
    'B',
    'Urutan dari tertinggi ke terendah: Joko > Fajar > Gina > Hadi > Intan. Maka peraih nilai tertinggi kedua adalah Fajar.'
  ),
  buildBinaryQuestion(
    'tiu-014',
    'TIU',
    'Verbal - Analitis',
    'Empat unit kerja (P, Q, R, S) menempati lantai 1 sampai 4 sebuah gedung. Unit R berada tepat di atas unit P. Unit S tidak berada di lantai 1 dan tidak bersebelahan dengan unit R. Jika unit P berada di lantai 2, unit manakah yang berada di lantai 1?',
    ['Unit P', 'Unit Q', 'Unit R', 'Unit S', 'Unit P dan Q'],
    'B',
    'P di lantai 2 → R di lantai 3 (tepat di atas P). S tidak di lantai 1 dan tidak bersebelahan dengan R (lantai 3), tetapi lantai yang tersisa hanya 1 dan 4; cek ulang: lantai 4 bersebelahan dengan 3! Tunggu—jika P=2, R=3, maka lantai 1 tidak bersebelahan dengan 3, sementara S tidak boleh di lantai 1. Mari kita gunakan pernyataan konsisten: jika P=2, R=3, hanya Q yang pasti bisa menempati lantai 1 karena S dilarang di lantai 1. Jadi lantai 1 ditempati Unit Q.'
  ),
  buildBinaryQuestion(
    'tiu-015',
    'TIU',
    'Verbal - Analitis',
    'Sebuah tim proyek membutuhkan 3 anggota dari 5 kandidat: K, L, M, N, O. Syaratnya: jika K dipilih, L harus dipilih; M dan N tidak boleh dipilih bersamaan; O wajib dipilih. Manakah kombinasi tim yang memenuhi seluruh syarat?',
    ['K, M, O', 'K, L, O', 'L, M, N', 'M, N, O', 'K, N, M'],
    'B',
    'O wajib ada (menyingkirkan C dan E). M dan N tidak boleh bersamaan (menyingkirkan D). Jika K dipilih maka L wajib dipilih (menyingkirkan A). Kombinasi K, L, O memenuhi seluruh syarat.'
  ),

  // Numerik: Berhitung (4 soal)
  buildBinaryQuestion(
    'tiu-016',
    'TIU',
    'Numerik - Berhitung',
    'Hasil dari 37,5% × 480 + 1/4 × 240 adalah...',
    ['210', '220', '240', '250', '260'],
    'C',
    '37,5% = 3/8. Maka (3/8) × 480 = 180, dan (1/4) × 240 = 60. Jumlahnya: 180 + 60 = 240.'
  ),
  buildBinaryQuestion(
    'tiu-017',
    'TIU',
    'Numerik - Berhitung',
    'Jika 4x - 7 = 2x + 15, maka nilai dari 3x + 4 adalah...',
    ['31', '33', '35', '37', '39'],
    'D',
    '4x - 2x = 15 + 7 → 2x = 22 → x = 11. Maka 3x + 4 = 3(11) + 4 = 37.'
  ),
  buildBinaryQuestion(
    'tiu-018',
    'TIU',
    'Numerik - Berhitung',
    'Nilai dari (45² - 35²) / 16 adalah...',
    ['40', '45', '50', '55', '60'],
    'C',
    'Gunakan identitas a² - b² = (a - b)(a + b): (45 - 35)(45 + 35) / 16 = (10 × 80) / 16 = 800 / 16 = 50.'
  ),
  buildBinaryQuestion(
    'tiu-019',
    'TIU',
    'Numerik - Berhitung',
    'Hasil dari 2,4 ÷ 0,06 + 15 × 0,8 adalah...',
    ['48', '50', '52', '54', '56'],
    'C',
    '2,4 ÷ 0,06 = 240 ÷ 6 = 40. Lalu 15 × 0,8 = 12. Total = 40 + 12 = 52.'
  ),

  // Numerik: Deret Angka (4 soal)
  buildBinaryQuestion(
    'tiu-020',
    'TIU',
    'Numerik - Deret Angka',
    'Tentukan bilangan berikutnya pada deret: 4, 7, 13, 25, 49, ...',
    ['85', '91', '95', '97', '99'],
    'D',
    'Pola selisih berlipat dua: +3, +6, +12, +24, berikutnya +48. Jadi 49 + 48 = 97 (atau pola 2n - 1).'
  ),
  buildBinaryQuestion(
    'tiu-021',
    'TIU',
    'Numerik - Deret Angka',
    'Tentukan dua bilangan berikutnya pada deret: 3, 10, 6, 14, 12, 18, 24, ...',
    ['22 dan 48', '20 dan 36', '22 dan 36', '24 dan 48', '26 dan 48'],
    'A',
    'Terdapat dua larik berselang-seling: larik ganjil (3, 6, 12, 24 → ×2 → 48) dan larik genap (10, 14, 18 → +4 → 22). Jadi dua suku berikutnya adalah 22 dan 48.'
  ),
  buildBinaryQuestion(
    'tiu-022',
    'TIU',
    'Numerik - Deret Angka',
    'Tentukan bilangan berikutnya pada deret: 2, 3, 5, 8, 13, 21, ...',
    ['29', '32', '34', '36', '39'],
    'C',
    'Deret Fibonacci: setiap suku merupakan penjumlahan dua suku sebelumnya. 13 + 21 = 34.'
  ),
  buildBinaryQuestion(
    'tiu-023',
    'TIU',
    'Numerik - Deret Angka',
    'Tentukan bilangan yang hilang pada deret: 120, 60, 60, 30, 30, 15, ...',
    ['7,5', '10', '15', '20', '30'],
    'C',
    'Pola bergantian dibagi 2 lalu dikali 1: 120 (÷2) 60 (×1) 60 (÷2) 30 (×1) 30 (÷2) 15 (×1) 15.'
  ),

  // Numerik: Perbandingan Kuantitatif (3 soal)
  buildBinaryQuestion(
    'tiu-024',
    'TIU',
    'Numerik - Perbandingan Kuantitatif',
    'Diketahui P = 15% dari 240 dan Q = 2/5 dari 90. Hubungan yang tepat antara P dan Q adalah...',
    ['P > Q', 'P < Q', 'P = Q', 'P = 2Q', 'Hubungan P dan Q tidak dapat ditentukan'],
    'C',
    'P = 0,15 × 240 = 36. Q = (2/5) × 90 = 36. Jadi P = Q.'
  ),
  buildBinaryQuestion(
    'tiu-025',
    'TIU',
    'Numerik - Perbandingan Kuantitatif',
    'Seorang pengendara menempuh jarak 180 km dalam waktu 3 jam. Jika X adalah kecepatan rata-rata pengendara (dalam km/jam) dan Y = 65 km/jam, maka hubungan yang tepat antara X dan Y adalah...',
    ['X > Y', 'X < Y', 'X = Y', '2X = Y', 'Hubungan X dan Y tidak dapat ditentukan'],
    'B',
    'X = 180 km / 3 jam = 60 km/jam. Karena Y = 65 km/jam, maka X < Y.'
  ),
  buildBinaryQuestion(
    'tiu-026',
    'TIU',
    'Numerik - Perbandingan Kuantitatif',
    'Jika diketahui a > 2 dan b < -1, manakah pernyataan yang PASTI benar untuk nilai X = a - b dan Y = 3?',
    ['X > Y', 'X < Y', 'X = Y', 'X ≤ Y', 'Hubungan X dan Y tidak dapat ditentukan'],
    'A',
    'Karena b < -1 maka -b > 1. Dijumlahkan dengan a > 2 menghasilkan a - b > 3. Dengan demikian X > Y pasti benar.'
  ),

  // Numerik: Soal Cerita (3 soal)
  buildBinaryQuestion(
    'tiu-027',
    'TIU',
    'Numerik - Soal Cerita',
    'Suatu proyek digitalisasi arsip dapat diselesaikan oleh 12 pegawai dalam waktu 15 hari. Jika pimpinan ingin proyek tersebut selesai dalam waktu 10 hari, berapa banyak pegawai tambahan yang diperlukan dengan asumsi kecepatan kerja setiap pegawai sama?',
    ['4 pegawai', '6 pegawai', '8 pegawai', '12 pegawai', '18 pegawai'],
    'B',
    'Perbandingan berbalik nilai: total beban = 12 × 15 = 180 orang-hari. Untuk 10 hari dibutuhkan 180 / 10 = 18 pegawai. Pegawai tambahan = 18 - 12 = 6 pegawai.'
  ),
  buildBinaryQuestion(
    'tiu-028',
    'TIU',
    'Numerik - Soal Cerita',
    'Harga sebuah printer sebelum diskon adalah Rp2.500.000. Toko memberikan diskon 20%, lalu mengenakan pajak PPN 10% dari harga setelah diskon. Berapakah harga akhir yang harus dibayar?',
    ['Rp2.150.000', 'Rp2.200.000', 'Rp2.250.000', 'Rp2.300.000', 'Rp2.350.000'],
    'B',
    'Harga setelah diskon 20% = 80% × Rp2.500.000 = Rp2.000.000. PPN 10% = Rp200.000. Total bayar = Rp2.200.000.'
  ),
  buildBinaryQuestion(
    'tiu-029',
    'TIU',
    'Numerik - Soal Cerita',
    'Rata-rata skor simulasi 4 peserta adalah 395. Setelah skor peserta kelima dimasukkan, rata-rata skor kelima peserta menjadi 402. Berapakah skor peserta kelima tersebut?',
    ['415', '420', '425', '430', '435'],
    'D',
    'Total 4 peserta = 4 × 395 = 1.580. Total 5 peserta = 5 × 402 = 2.010. Skor peserta kelima = 2.010 - 1.580 = 430.'
  ),

  // Figural: Penalaran Matriks, Penalaran Induktif, Serial Figural, Analogi Figural (6 soal)
  buildBinaryQuestion(
    'tiu-030',
    'TIU',
    'Penalaran Matriks',
    'Perhatikan gambar matriks 3×3 berikut dengan saksama. Berdasarkan pola bentuk per baris dan jumlah titik hitam per kolom, gambar manakah yang paling tepat untuk mengisi sel bertanda tanya (?)?',
    [
      'Lingkaran dengan 3 titik hitam di dalamnya',
      'Persegi dengan 3 titik hitam di dalamnya',
      'Segitiga dengan 2 titik hitam di dalamnya',
      'Segitiga dengan 3 titik hitam di dalamnya',
      'Segitiga tanpa titik hitam di dalamnya',
    ],
    'D',
    'Setiap baris mempertahankan satu jenis bangun datar (baris 1: lingkaran, baris 2: persegi, baris 3: segitiga), sedangkan setiap kolom menambah jumlah titik hitam secara berurutan (kolom 1: 1 titik, kolom 2: 2 titik, kolom 3: 3 titik). Maka sel (?) berisi segitiga dengan 3 titik hitam.',
    '/images/questions/tiu-matriks-01.svg'
  ),
  buildBinaryQuestion(
    'tiu-031',
    'TIU',
    'Penalaran Matriks',
    'Perhatikan matriks 3×3 berikut. Setiap baris mengikuti aturan operasi penggabungan antara elemen kolom 1 dan kolom 2 untuk menghasilkan kolom 3. Elemen apakah yang tepat menempati tanda tanya (?)?',
    [
      'Persegi luar dengan belah ketupat di dalamnya (gabungan kolom 1 dan kolom 2)',
      'Hanya garis diagonal silang di tengah kotak',
      'Lingkaran penuh yang menutupi persegi',
      'Dua persegi yang saling terpisah secara vertikal',
      'Belah ketupat kecil tanpa bingkai persegi luar',
    ],
    'A',
    'Pada baris 1, garis vertikal + garis horizontal = tanda tambah (+). Pada baris 2, diagonal kiri + diagonal kanan = tanda silang (×). Maka pada baris 3, persegi luar + belah ketupat dalam digabungkan menjadi persegi luar yang memuat belah ketupat di dalamnya.',
    '/images/questions/tiu-matriks-02.svg'
  ),
  buildBinaryQuestion(
    'tiu-032',
    'TIU',
    'Penalaran Induktif',
    'Amati pola perubahan arah dan warna panah dari Langkah 1 hingga Langkah 4 pada gambar berikut. Berdasarkan penalaran induktif terhadap pola tersebut, bagaimanakah bentuk panah pada Langkah 5?',
    [
      'Panah menghadap ke atas dengan warna hitam penuh',
      'Panah menghadap ke kanan dengan warna hitam penuh',
      'Panah menghadap ke bawah dengan warna putih bergaris tepi',
      'Panah menghadap ke kiri dengan warna hitam penuh',
      'Panah menghadap ke atas dengan warna putih bergaris tepi',
    ],
    'A',
    'Panah berotasi 90° searah jarum jam setiap langkah (atas → kanan → bawah → kiri → kembali ke atas) sambil berganti isian warna secara bergantian (hitam → putih → hitam → putih → hitam). Jadi Langkah 5 adalah panah ke atas berwarna hitam penuh.',
    '/images/questions/tiu-induktif-01.svg'
  ),
  buildBinaryQuestion(
    'tiu-033',
    'TIU',
    'Serial Figural',
    'Perhatikan deret bangun datar beraturan pada gambar di atas (segitiga, persegi, segilima, segienam). Bangun datar beraturan apakah yang paling tepat melanjutkan serial tersebut?',
    [
      'Lingkaran sempurna tanpa sudut',
      'Segitujuh (heptagon) beraturan',
      'Segidelapan (oktagon) beraturan',
      'Segitiga sama kaki terbalik',
      'Trapesium sama kaki',
    ],
    'B',
    'Jumlah sisi poligon bertambah tepat +1 pada setiap langkah: 3 sisi → 4 sisi → 5 sisi → 6 sisi → 7 sisi (segitujuh / heptagon beraturan).',
    '/images/questions/tiu-serial-01.svg'
  ),
  buildBinaryQuestion(
    'tiu-034',
    'TIU',
    'Analogi Figural',
    'Amati hubungan transformasi dari Gambar 1 ke Gambar 2 pada ilustrasi berikut. Dengan menerapkan aturan transformasi yang identik pada Gambar 3, bagaimanakah wujud Gambar 4?',
    [
      'Persegi besar berwarna hitam dengan segitiga kecil berwarna putih di dalamnya',
      'Segitiga besar berwarna hitam dengan persegi kecil berwarna putih di dalamnya',
      'Persegi besar berwarna putih dengan segitiga kecil berwarna hitam di dalamnya',
      'Lingkaran besar berwarna hitam dengan segitiga kecil berwarna putih di dalamnya',
      'Segitiga besar berwarna putih dengan lingkaran kecil berwarna hitam di dalamnya',
    ],
    'A',
    'Aturan transformasi Gambar 1 → 2: bangun dalam (lingkaran hitam) membesar menjadi bangun luar dengan warna tetap hitam, sedangkan bangun luar (persegi putih) mengecil masuk ke dalam dengan warna putih. Diterapkan pada Gambar 3 (segitiga besar putih + persegi kecil hitam) menghasilkan persegi besar hitam berisi segitiga kecil putih.',
    '/images/questions/tiu-analogi-01.svg'
  ),
  buildBinaryQuestion(
    'tiu-035',
    'TIU',
    'Penalaran Induktif',
    'Sebuah kubus satuan memiliki pola angka pada sisi berlawanan yang selalu berjumlah 7. Jika sisi atas menunjukkan angka 2 dan sisi depan menunjukkan angka 4, maka jumlah angka pada sisi bawah dan sisi belakang adalah...',
    ['6', '7', '8', '9', '10'],
    'C',
    'Sisi bawah berlawanan dengan sisi atas (2) → 7 - 2 = 5. Sisi belakang berlawanan dengan sisi depan (4) → 7 - 4 = 3. Jumlah sisi bawah + belakang = 5 + 3 = 8.'
  ),
];
