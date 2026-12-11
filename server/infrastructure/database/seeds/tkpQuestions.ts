import { buildTkpQuestion, type SeedQuestion } from './types.js';

export const TKP_QUESTIONS: SeedQuestion[] = [
  // Pelayanan Publik (8 soal)
  buildTkpQuestion(
    'tkp-001',
    'Pelayanan Publik',
    'Menjelang jam istirahat siang, masih ada seorang warga lanjut usia yang menunggu antrean pengurusan dokumen kependudukan dengan berkas yang sedikit kurang lengkap. Sikap Anda sebagai petugas loket adalah...',
    [
      ['Menutup loket tepat waktu agar jadwal istirahat tidak terganggu lalu memintanya kembali besok', 1],
      ['Memeriksa kelengkapan berkasnya sambil menjelaskan kekurangan secara ramah dan memandu solusi tercepat sebelum bergantian istirahat dengan rekan', 5],
      ['Memintanya langsung ke petugas keamanan untuk menanyakan daftar persyaratan lengkap', 2],
      ['Menerima berkas seadanya tanpa memeriksa agar antrean cepat selesai', 3],
      ['Melayani warga tersebut setelah jam istirahat usai sambil memberinya nomor antrean baru', 4],
    ],
    'Pelayanan publik prima mengutamakan empati, kejelasan informasi, dan solusi bagi kelompok rentan (lansia) tanpa mengabaikan prosedur kerja.'
  ),
  buildTkpQuestion(
    'tkp-002',
    'Pelayanan Publik',
    'Seorang pemohon layanan menyampaikan keluhan dengan nada tinggi karena proses verifikasi berkasnya memakan waktu lebih lama dari perkiraan. Tindakan yang paling tepat Anda lakukan adalah...',
    [
      ['Menenangkan pemohon dengan sikap sopan, mendengarkan keluhannya hingga selesai, memeriksa status berkas secara transparan, dan memberikan kepastian waktu penyelesaian', 5],
      ['Membalas dengan nada tegas agar pemohon menghormati petugas yang sedang bekerja keras', 1],
      ['Menjelaskan bahwa keterlambatan bukan salah Anda melainkan kesalahan bagian verifikasi belakang', 2],
      ['Meminta pemohon menunggu di kursi tunggu sementara Anda melaporkan kejadian ini kepada atasan', 4],
      ['Memberikan formulir pengaduan tertulis lalu melanjutkan pemanggilan nomor antrean berikutnya', 3],
    ],
    'Komunikasi empatik, mendengarkan aktif, transparansi status layanan, dan kepastian penyelesaian merupakan standar tertinggi penanganan keluhan publik.'
  ),
  buildTkpQuestion(
    'tkp-003',
    'Pelayanan Publik',
    'Kantor Anda baru saja menerapkan sistem antrean daring, namun banyak warga desa sekitar yang belum memahami cara mendaftar melalui ponsel. Sebagai petugas layanan, langkah terbaik Anda adalah...',
    [
      ['Tetap menolak warga yang datang tanpa kode antrean daring agar aturan segera dipatuhi', 1],
      ['Mengusulkan penyediaan meja pendampingan pendaftaran daring di lobi sekaligus membantu warga mendaftar saat itu juga dengan ramah', 5],
      ['Memasang poster panduan berukuran besar di pintu masuk dan membiarkan warga membacanya sendiri', 3],
      ['Membantu mendaftarkan warga secara pribadi hanya jika antrean sedang sangat sepi', 4],
      ['Meminta warga pulang dulu dan meminta bantuan anggota keluarganya yang lebih muda', 2],
    ],
    'Inovasi layanan harus tetap inklusif; menyediakan pendampingan langsung dan mengusulkan solusi sistemik (meja bantuan) menjaga aksesibilitas bagi semua warga.'
  ),
  buildTkpQuestion(
    'tkp-004',
    'Pelayanan Publik',
    'Seorang kenalan dekat keluarga Anda datang ke kantor dan meminta berkas perizinannya didahulukan tanpa mengantre. Bagaimana Anda menyikapinya?',
    [
      ['Mendahulukannya diam-diam saat petugas lain tidak memperhatikan demi menjaga hubungan baik', 1],
      ['Menolak secara halus dan sopan, menjelaskan bahwa seluruh pemohon dilayani berdasarkan urutan antrean yang adil, serta membantunya mengambil nomor antrean sesuai prosedur', 5],
      ['Meminta rekan kerja lain yang memproses berkasnya agar Anda tidak terlihat memihak', 2],
      ['Memintanya menunggu di ruang kerja Anda sambil menunggu antrean sedikit berkurang', 3],
      ['Menjelaskan aturan antrean dengan singkat tanpa menawarkan bantuan informasi persyaratan', 4],
    ],
    'Prinsip keadilan dan non-diskriminasi menuntut penolakan gratifikasi/keistimewaan secara santun namun tegas sesuai SOP.'
  ),
  buildTkpQuestion(
    'tkp-005',
    'Pelayanan Publik',
    'Saat terjadi pemadaman listrik mendadak di kantor pelayanan sehingga komputer loket mati selama 30 menit, langkah terbaik yang Anda lakukan adalah...',
    [
      ['Segera menginformasikan kondisi gangguan secara terbuka kepada warga, mencatat data antrean manual agar urutan tidak hilang, dan berkoordinasi dengan teknisi terkait estimasi pemulihan', 5],
      ['Meninggalkan meja loket untuk beristirahat sampai listrik kembali menyala normal', 1],
      ['Meminta seluruh warga pulang karena layanan tidak dapat dilanjutkan tanpa komputer', 2],
      ['Menunggu instruksi kepala kantor terlebih dahulu sebelum berbicara kepada warga di ruang tunggu', 3],
      ['Menjelaskan kondisi listrik padam kepada warga yang bertanya di depan loket', 4],
    ],
    'Komunikasi proaktif, mitigasi antrean manual, dan koordinasi pemulihan mencegah kebingungan serta menjaga kepercayaan publik saat gangguan teknis.'
  ),
  buildTkpQuestion(
    'tkp-006',
    'Pelayanan Publik',
    'Seorang warga penyandang disabilitas tunanetra datang seorang diri untuk mengurus surat keterangan di unit kerja Anda. Sikap yang paling tepat adalah...',
    [
      ['Menghampirinya dengan sopan, menawarkan bantuan pendampingan, menjelaskan setiap langkah secara lisan yang jelas, dan memprioritaskan akses layanan ramah disabilitas', 5],
      ['Memanggil nomor antreannya dari pengeras suara seperti pemohon lain pada umumnya', 2],
      ['Memintanya membawa pendamping keluarga terlebih dahulu agar tidak terjadi kesalahan pengisian formulir', 1],
      ['Meminta satpam mengarahkannya ke kursi tunggu paling depan sambil menunggu gilirannya tiba', 4],
      ['Memberikan formulir cetak kepadanya dan memintanya mencari orang sekitar untuk membacakannya', 3],
    ],
    'Pelayanan publik inklusif mewajibkan penyediaan aksesibilitas dan pendampingan penuh martabat bagi penyandang disabilitas.'
  ),
  buildTkpQuestion(
    'tkp-007',
    'Pelayanan Publik',
    'Anda menemukan bahwa alur formulir layanan di unit Anda memiliki dua kolom isian berulang yang sering membingungkan masyarakat dan memperlambat waktu layanan. Apa yang Anda lakukan?',
    [
      ['Membiarkannya karena format formulir tersebut sudah dipakai bertahun-tahun sejak sebelum Anda masuk', 1],
      ['Mendokumentasikan kendala yang dialami pemohon dan mengusulkan penyederhanaan format formulir kepada pimpinan dalam rapat evaluasi layanan', 5],
      ['Mengubah sendiri format formulir dan mencetaknya tanpa persetujuan pimpinan', 2],
      ['Sering membantu mengisi ulang kolom tersebut tanpa melaporkan masalahnya ke pimpinan', 4],
      ['Menempelkan catatan koreksi kecil dengan pulpen di papan contoh pengisian', 3],
    ],
    'Perbaikan berkelanjutan (continuous improvement) melalui usulan terstruktur berdasarkan data lapangan menghasilkan peningkatan mutu layanan jangka panjang.'
  ),
  buildTkpQuestion(
    'tkp-008',
    'Pelayanan Publik',
    'Setelah Anda membantu proses pengurusan izin usaha seorang warga hingga selesai tepat waktu, warga tersebut menyelipkan amplop berisi uang terima kasih di atas meja Anda. Reaksi Anda adalah...',
    [
      ['Mengembalikan amplop tersebut segera dengan sopan sambil menjelaskan bahwa seluruh layanan diberikan gratis sesuai ketentuan dan sudah menjadi tugas Anda', 5],
      ['Menerimanya lalu memasukkannya ke kotak amal masjid kantor', 2],
      ['Menerimanya karena warga memberikan dengan ikhlas tanpa diminta', 1],
      ['Menolak dengan nada keras di depan warga lain agar menjadi pelajaran', 3],
      ['Menolaknya secara singkat lalu segera mengalihkan perhatian ke layar komputer', 4],
    ],
    'Pelayanan publik berintegritas menolak segala bentuk pungutan liar atau gratifikasi dengan tetap menjaga kesantunan dan edukasi kepada warga.'
  ),

  // Jejaring Kerja (7 soal)
  buildTkpQuestion(
    'tkp-009',
    'Jejaring Kerja',
    'Anda ditugaskan dalam tim lintas bidang yang beranggotakan pegawai dari tiga instansi berbeda untuk menyusun laporan terpadu. Di awal rapat, terlihat perbedaan istilah dan gaya kerja antarinstansi. Langkah Anda adalah...',
    [
      ['Mengajak seluruh anggota menyepakati tujuan bersama, menyamakan definisi istilah kunci, serta membagi peran dan jadwal koordinasi yang jelas', 5],
      ['Mengerjakan bagian instansi Anda sendiri terlebih dahulu lalu menggabungkannya di hari terakhir', 2],
      ['Mempertahankan format laporan dari instansi Anda karena dianggap paling lengkap', 1],
      ['Mengikuti saja usulan anggota yang jabatannya paling senior tanpa memberi masukan', 3],
      ['Berkoordinasi akrab hanya dengan rekan dari instansi yang paling mudah diajak diskusi', 4],
    ],
    'Membangun kesepahaman tujuan, bahasa kerja bersama, dan pembagian peran yang jelas adalah fondasi kolaborasi lintas instansi yang efektif.'
  ),
  buildTkpQuestion(
    'tkp-010',
    'Jejaring Kerja',
    'Seorang rekan dari bidang lain kesulitan menyediakan data dukung untuk laporan Anda karena beban kerjanya sedang menumpuk. Sikap Anda sebaiknya...',
    [
      ['Melaporkannya langsung kepada atasan bahwa ia menghambat penyelesaian tugas Anda', 1],
      ['Menemuinya secara persuasif, menanyakan kendala spesifiknya, dan menawarkan bantuan teknis penyaringan data agar pekerjaan lebih ringan dan selesai tepat waktu', 5],
      ['Menunggu sampai ia sempat mengirimkan data meskipun tenggat waktu semakin dekat', 2],
      ['Mengirim pesan pengingat singkat setiap hari agar ia tidak lupa', 4],
      ['Mencari perkiraan data sendiri dari tahun lalu tanpa berkoordinasi dengannya', 3],
    ],
    'Jejaring kerja yang kuat dibangun di atas empati, komunikasi konstruktif, dan kesediaan saling membantu demi tujuan organisasi bersama.'
  ),
  buildTkpQuestion(
    'tkp-011',
    'Jejaring Kerja',
    'Anda baru saja dimutasi ke unit kerja baru yang sebagian besar pegawainya belum Anda kenal. Agar segera membangun relasi kerja yang produktif, hal pertama yang Anda lakukan adalah...',
    [
      ['Memperkenalkan diri secara ramah kepada rekan dan pimpinan, mempelajari alur kerja unit, serta terbuka berdiskusi dan membantu tugas tim', 5],
      ['Menunggu rekan lain menyapa terlebih dahulu agar tidak terkesan terlalu agresif', 2],
      ['Fokus bekerja sendiri di meja agar cepat menunjukkan kinerja individu', 3],
      ['Hanya bergaul dengan rekan satu angkatan CPNS yang kebetulan ada di kantor tersebut', 1],
      ['Mengamati dinamika kantor selama beberapa minggu sebelum aktif berpendapat', 4],
    ],
    'Sikap proaktif, rendah hati, dan terbuka belajar mempercepat adaptasi dan membangun jejaring kolaboratif di lingkungan baru.'
  ),
  buildTkpQuestion(
    'tkp-012',
    'Jejaring Kerja',
    'Dalam rapat koordinasi dengan mitra perguruan tinggi, terjadi perbedaan pendapat yang cukup tajam terkait metodologi survei kepuasan masyarakat. Peran yang sebaiknya Anda ambil adalah...',
    [
      ['Menengahi diskusi dengan merangkum poin keunggulan masing-masing usulan dan mencari titik temu berbasis tujuan serta ketersediaan sumber daya', 5],
      ['Memihak pendapat atasan Anda secara mutlak agar instansi terlihat solid', 2],
      ['Diam saja agar tidak terlibat dalam perdebatan yang memanas', 1],
      ['Mengusulkan penundaan rapat tanpa menetapkan tindak lanjut yang jelas', 3],
      ['Mencatat seluruh perdebatan lalu menyerahkan keputusan sepenuhnya kepada pimpinan rapat', 4],
    ],
    'Kemampuan memfasilitasi titik temu berbasis data dan tujuan bersama menjaga keharmonisan kemitraan sekaligus menghasilkan keputusan bermutu.'
  ),
  buildTkpQuestion(
    'tkp-013',
    'Jejaring Kerja',
    'Setelah sebuah kegiatan seminar bersama komunitas lokal selesai dengan sukses, tindakan yang paling tepat untuk merawat jejaring kerja jangka panjang adalah...',
    [
      ['Mengirimkan ucapan terima kasih resmi, berbagi dokumentasi dan ringkasan hasil kegiatan, serta menjaga komunikasi terbuka untuk kolaborasi berikutnya', 5],
      ['Menghubungi mereka lagi nanti hanya ketika kantor membutuhkan bantuan acara serupa', 2],
      ['Menyimpan nomor kontak panitia tanpa perlu mengirim pesan lanjutan', 3],
      ['Mengakhiri grup koordinasi segera setelah laporan keuangan selesai', 1],
      ['Mengucapkan terima kasih singkat di grup pesan sebelum menutup koordinasi', 4],
    ],
    'Apresiasi tulus, transparansi hasil, dan pemeliharaan komunikasi pascakegiatan memperkuat modal sosial dan keberlanjutan jejaring kerja.'
  ),
  buildTkpQuestion(
    'tkp-014',
    'Jejaring Kerja',
    'Salah satu anggota tim proyek tidak menyelesaikan bagian presentasinya menjelang batas waktu karena salah memahami instruksi. Sebagai koordinator tim, sikap Anda adalah...',
    [
      ['Menegurnya di depan seluruh anggota rapat agar ia lebih teliti di masa depan', 1],
      ['Berdiskusi empat mata untuk meluruskan instruksi, menyusun langkah perbaikan bersama, dan mendistribusikan dukungan tim agar presentasi tetap optimal', 5],
      ['Mengambil alih seluruh bagiannya dan mengerjakannya sendirian hingga larut malam tanpa berkomunikasi lagi', 3],
      ['Menghapus bagian materinya dari bahan presentasi tanpa memberitahunya', 2],
      ['Memintanya memperbaiki sendiri secepatnya sambil memberi panduan tertulis singkat', 4],
    ],
    'Kepemimpinan kolaboratif menyelesaikan masalah tanpa mempermalukan individu, meluruskan miskomunikasi, dan menggerakkan sinergi tim.'
  ),
  buildTkpQuestion(
    'tkp-015',
    'Jejaring Kerja',
    'Seorang rekan dari divisi keuangan membagikan informasi pembaruan aturan pertanggungjawaban perjalanan dinas yang sangat membantu pekerjaan Anda. Respons terbaik Anda adalah...',
    [
      ['Mengucapkan terima kasih, mempelajari pembaruan tersebut, dan membagikan ringkasannya kepada rekan satu tim agar seluruh unit tertib administrasi', 5],
      ['Menyimpan informasi tersebut untuk diri sendiri agar laporan Anda paling rapi', 1],
      ['Membacanya sekilas lalu menyimpannya di folder email untuk dilihat nanti', 3],
      ['Mengucapkan terima kasih singkat tanpa meneruskannya kepada rekan tim lainnya', 4],
      ['Mengabaikannya sampai ada surat edaran resmi tercetak di papan pengumuman', 2],
    ],
    'Berbagi pengetahuan lintas tim memperkuat jejaring kerja internal sekaligus meningkatkan kepatuhan administrasi organisasi.'
  ),

  // Sosial Budaya (7 soal)
  buildTkpQuestion(
    'tkp-016',
    'Sosial Budaya',
    'Anda ditempatkan di daerah yang mayoritas penduduknya menggunakan bahasa daerah dan memiliki adat penyambutan tamu yang berbeda dari daerah asal Anda. Sikap yang paling tepat adalah...',
    [
      ['Menghormati adat setempat, mempelajari ungkapan dasar bahasa daerah untuk membangun keakraban, sambil tetap menggunakan Bahasa Indonesia dalam urusan resmi', 5],
      ['Meminta warga sekitar selalu menyesuaikan diri dengan kebiasaan kota asal Anda', 1],
      ['Menghindari interaksi sosial di luar jam kantor agar tidak salah bersikap', 2],
      ['Menghormati adat setempat dari jauh tanpa perlu mengenal kebiasaan masyarakat sekitar', 3],
      ['Ikut hadir pada acara resmi kantor namun membatasi diri dalam kegiatan kemasyarakatan', 4],
    ],
    'Kepekaan sosial budaya menuntut penghormatan terhadap kearifan lokal dan kesediaan beradaptasi secara hangat tanpa mengurangi profesionalisme.'
  ),
  buildTkpQuestion(
    'tkp-017',
    'Sosial Budaya',
    'Di ruang kerja Anda terdapat rekan dari berbagai latar belakang agama. Saat menjadwalkan rapat evaluasi tim pada hari Jumat siang, keputusan yang paling bijaksana adalah...',
    [
      ['Menyesuaikan jadwal rapat agar tidak berbenturan dengan waktu ibadah salat Jumat dan memberi kelonggaran waktu ibadah bagi seluruh pegawai', 5],
      ['Tetap menjadwalkan rapat pukul 12.00 agar seluruh agenda cepat selesai sebelum sore', 1],
      ['Meminta rekan yang beribadah menyusul rapat di tengah pembahasan', 2],
      ['Memindahkan rapat tanpa mengomunikasikan alasannya kepada anggota tim', 3],
      ['Menanyakan kesediaan peserta di grup pesan dan mengikuti suara terbanyak', 4],
    ],
    'Toleransi aktif dalam lingkungan kerja diwujudkan dengan menghormati hak beribadah setiap rekan kerja dalam perencanaan jadwal bersama.'
  ),
  buildTkpQuestion(
    'tkp-018',
    'Sosial Budaya',
    'Seorang rekan kerja melontarkan candaan yang menyinggung stereotip suku tertentu saat jam makan siang di kantin kantor. Bagaimana Anda menyikapinya?',
    [
      ['Mengingatkan secara tenang dan santun bahwa candaan berbasis stereotip suku dapat melukai perasaan orang lain dan mengalihkan topik ke percakapan yang inklusif', 5],
      ['Ikut tertawa agar suasana kantin tetap cair dan tidak canggung', 1],
      ['Memarahinya dengan suara keras di depan semua orang di kantin', 2],
      ['Diam saja dan segera meninggalkan meja makan tanpa berkata apa pun', 3],
      ['Menyampaikan ketidaknyamanan secara pribadi setelah makan siang jika rekan lain ikut tersinggung', 4],
    ],
    'Keberanian etis yang disampaikan secara santun menjaga iklim kerja yang saling menghormati serta mencegah normalisasi diskriminasi.'
  ),
  buildTkpQuestion(
    'tkp-019',
    'Sosial Budaya',
    'Saat melakukan sosialisasi program pemerintah di sebuah desa adat, tokoh masyarakat menyampaikan kekhawatiran bahwa program tersebut akan menggeser tradisi lokal mereka. Tindakan terbaik Anda adalah...',
    [
      ['Mendengarkan aspirasi tokoh adat dengan penuh hormat, menjelaskan tujuan program secara jernih, dan mencari cara pelaksanaan yang selaras dengan kearifan lokal', 5],
      ['Menegaskan bahwa program pusat wajib dijalankan tanpa perubahan apa pun', 1],
      ['Menghentikan sosialisasi dan melaporkan desa tersebut menolak program pemerintah', 2],
      ['Mencatat keberatan mereka tanpa memberikan penjelasan lebih lanjut di tempat', 3],
      ['Menjelaskan manfaat ekonomi program sambil meminta warga menyesuaikan tradisinya', 4],
    ],
    'Pendekatan dialogis dan penghormatan terhadap kearifan lokal membangun kepercayaan masyarakat serta keberhasilan implementasi kebijakan publik.'
  ),
  buildTkpQuestion(
    'tkp-020',
    'Sosial Budaya',
    'Dalam tim kerja Anda, terdapat perbedaan gaya komunikasi antar-generasi: pegawai senior menyukai diskusi tatap muka terstruktur, sedangkan pegawai muda terbiasa berkoordinasi cepat lewat pesan instan. Sikap Anda adalah...',
    [
      ['Menjembatani keduanya dengan menyepakati kanal komunikasi resmi yang nyaman bagi semua generasi, misalnya ringkasan rapat tertulis dan pesan singkat untuk hal mendesak', 5],
      ['Menganggap cara generasi senior sudah ketinggalan zaman dan tetap memakai pesan instan saja', 1],
      ['Mengeluh kepada rekan seusia tentang sulitnya bekerja bersama pegawai senior', 2],
      ['Mengikuti gaya komunikasi masing-masing tanpa mengusulkan kesepakatan tim', 4],
      ['Hanya berkomunikasi melalui surat dinas formal untuk menghindari salah paham', 3],
    ],
    'Adaptabilitas sosial budaya mencakup kepekaan lintas generasi untuk menciptakan pola komunikasi yang inklusif dan efektif.'
  ),
  buildTkpQuestion(
    'tkp-021',
    'Sosial Budaya',
    'Lingkungan tempat tinggal Anda mengadakan kerja bakti membersihkan saluran air menjelang musim hujan pada hari Minggu pagi, sementara Anda merasa cukup lelah setelah bekerja sepekan. Sikap Anda adalah...',
    [
      ['Berpartisipasi aktif dalam kerja bakti sesuai kemampuan fisik untuk mempererat kerukunan dan kepedulian terhadap lingkungan sekitar', 5],
      ['Menutup pintu rumah dan berpura-pura sedang bepergian ke luar kota', 1],
      ['Hanya menyumbang minuman tanpa pernah menyapa tetangga sekitar', 3],
      ['Datang sebentar hanya untuk mengisi daftar hadir lalu langsung pulang', 2],
      ['Menyampaikan izin dengan sopan jika memang sakit dan tetap berkontribusi menyediakan konsumsi warga', 4],
    ],
    'Gotong royong dan kepedulian sosial di lingkungan tempat tinggal mencerminkan nilai sosial budaya bangsa Indonesia.'
  ),
  buildTkpQuestion(
    'tkp-022',
    'Sosial Budaya',
    'Saat Anda bertugas melayani pengungsi bencana alam yang berasal dari beragam latar belakang sosial, seorang warga mengeluhkan pembagian bantuan terasa kurang merata. Sikap Anda adalah...',
    [
      ['Mendengarkan keluhannya dengan empati, memeriksa data distribusi secara transparan bersama koordinator posko, dan memastikan seluruh warga mendapat hak yang adil sesuai prioritas kebutuhan', 5],
      ['Memintanya bersyukur dengan bantuan yang sudah diterima dan tidak banyak menuntut', 1],
      ['Memberikan bantuan tambahan secara diam-diam kepadanya agar ia tidak protes lagi', 2],
      ['Mengarahkannya berbicara langsung kepada kepala desa tanpa memeriksa data posko', 3],
      ['Mencatat keluhannya untuk dibahas pada rapat evaluasi malam hari', 4],
    ],
    'Keadilan, empati, dan transparansi distribusi sangat penting dalam meredam kecemburuan sosial pada situasi tanggap darurat.'
  ),

  // Adaptasi TIK (8 soal — submateri kunci 2026!)
  buildTkpQuestion(
    'tkp-023',
    'Adaptasi TIK',
    'Instansi Anda baru meluncurkan aplikasi persuratan elektronik berbasis cloud untuk menggantikan disposisi kertas. Sebagian rekan senior masih kesulitan mengoperasikannya. Langkah terbaik yang Anda ambil adalah...',
    [
      ['Mempelajari seluruh fitur aplikasi dengan cepat, menggunakannya secara konsisten, dan membuat panduan ringkas serta mendampingi rekan senior yang membutuhkan bantuan', 5],
      ['Tetap mencetak surat kertas secara paralel karena lebih terbiasa dengan cara lama', 2],
      ['Menguasai aplikasi tersebut untuk pekerjaan sendiri dan membiarkan rekan lain belajar dari tim IT', 3],
      ['Mengkritik aplikasi baru tersebut karena dianggap menambah langkah pekerjaan', 1],
      ['Menggunakan aplikasi baru sesuai instruksi dan membantu rekan jika diminta langsung', 4],
    ],
    'Adaptasi TIK yang unggul tidak hanya cepat menguasai sistem baru, tetapi juga mendorong literasi digital bersama di lingkungan kerja.'
  ),
  buildTkpQuestion(
    'tkp-024',
    'Adaptasi TIK',
    'Anda menerima email yang mengaku dari "Admin Kepegawaian" meminta Anda segera mengklik tautan eksternal dan memasukkan kata sandi akun ASN untuk pembaruan data gaji. Sikap Anda adalah...',
    [
      ['Memverifikasi keaslian alamat pengirim, tidak mengklik tautan mencurigakan, mengonfirmasi melalui kanal resmi unit IT/kepegawaian, serta melaporkan indikasi phishing tersebut', 5],
      ['Segera mengklik tautan dan mengisi data agar pembayaran gaji tidak tertunda', 1],
      ['Meneruskan email tersebut ke grup WhatsApp kantor untuk menanyakan kebenarannya', 2],
      ['Menghapus email tersebut tanpa melaporkannya kepada pengelola keamanan informasi', 4],
      ['Membuka tautannya di ponsel pribadi terlebih dahulu untuk memastikan tampilannya', 3],
    ],
    'Kesadaran keamanan siber (anti-phishing) adalah bagian vital Adaptasi TIK: jangan klik tautan mencurigakan, verifikasi lewat kanal resmi, dan laporkan agar rekan lain terlindungi.'
  ),
  buildTkpQuestion(
    'tkp-025',
    'Adaptasi TIK',
    'Unit kerja Anda memiliki ribuan baris data layanan bulanan yang selama ini direkap manual sehingga sering terjadi salah hitung. Anda memiliki pemahaman dasar pengolahan data spreadsheet/otomasi. Tindakan Anda adalah...',
    [
      ['Merancang template rekap otomatis dengan rumus validasi data, mengujinya terlebih dahulu pada sampel, lalu mengusulkan penggunaannya kepada pimpinan dan tim', 5],
      ['Tetap merekap manual seperti biasa agar tidak perlu menjelaskan perubahan cara kerja', 2],
      ['Langsung mengganti file master bersama tanpa mencadangkan data sebelumnya', 1],
      ['Menggunakan rumus otomatis hanya pada file pribadi tanpa berbagi ke tim', 3],
      ['Mengusulkan secara lisan kepada pimpinan agar membeli perangkat lunak berbayar baru', 4],
    ],
    'Pemanfaatan teknologi tepat guna secara terukur, aman (melalui uji coba), dan kolaboratif meningkatkan akurasi serta efisiensi birokrasi.'
  ),
  buildTkpQuestion(
    'tkp-026',
    'Adaptasi TIK',
    'Saat bekerja dengan dokumen yang memuat data pribadi warga (NIK, alamat, nomor telepon), seorang rekan menyarankan mengunggah file tersebut ke layanan konversi PDF publik gratis di internet agar cepat selesai. Sikap Anda adalah...',
    [
      ['Menolak secara sopan sambil menjelaskan risiko kebocoran data pribadi, lalu menggunakan perangkat lunak resmi atau alat luring yang disetujui instansi', 5],
      ['Menyetujuinya karena prosesnya cepat dan dokumen bisa dihapus setelah diunduh', 1],
      ['Mengunggahnya dengan mengganti nama file agar tidak mudah dikenali', 2],
      ['Meminta izin lisan kepada rekan kerja lain sebelum menggunakan situs publik tersebut', 3],
      ['Menolak mengunggahnya namun membiarkan rekan tersebut melakukannya sendiri', 4],
    ],
    'Perlindungan data pribadi (PDP) dan keamanan informasi melarang pengunggahan data sensitif warga ke layanan pihak ketiga yang tidak terverifikasi.'
  ),
  buildTkpQuestion(
    'tkp-027',
    'Adaptasi TIK',
    'Saat rapat daring penting bersama pimpinan daerah berlangsung, koneksi internet di ruangan Anda tiba-tiba tidak stabil sehingga suara Anda terputus-putus. Langkah adaptif yang paling tepat adalah...',
    [
      ['Segera mematikan kamera untuk menghemat bandwidth, beralih ke koneksi cadangan/tethering, serta menuliskan poin penting di kolom chat agar komunikasi tetap tersampaikan', 5],
      ['Keluar dari ruang rapat daring tanpa memberi kabar hingga sinyal membaik', 1],
      ['Tetap berbicara panjang lebar meskipun peserta lain berulang kali mengatakan suara tidak terdengar', 2],
      ['Meminta rapat ditunda ke hari lain karena koneksi di ruangan Anda bermasalah', 3],
      ['Menuliskan permintaan maaf di kolom chat lalu hanya menyimak sampai rapat selesai', 4],
    ],
    'Kesiapan mitigasi teknis saat kolaborasi digital menunjukkan kematangan literasi TIK dan fokus pada kelancaran komunikasi kerja.'
  ),
  buildTkpQuestion(
    'tkp-028',
    'Adaptasi TIK',
    'Pemerintah mendorong pemanfaatan kecerdasan buatan (AI) secara etis untuk meningkatkan produktivitas administrasi. Jika Anda ingin memanfaatkan alat bantu AI untuk merangkum notula rapat internal, prinsip utama yang wajib Anda terapkan adalah...',
    [
      ['Memastikan tidak memasukkan informasi rahasia/data pribadi ke platform publik, mematuhi kebijakan TI instansi, dan selalu memverifikasi akurasi hasil ringkasan secara manual', 5],
      ['Mengunggah seluruh rekaman rapat rahasia ke aplikasi AI gratis lalu langsung mengirim hasilnya tanpa dibaca ulang', 1],
      ['Menolak keras segala bentuk pemanfaatan teknologi AI karena dianggap tidak aman seluruhnya', 2],
      ['Menggunakan AI secara diam-diam tanpa memeriksa kembali fakta dan angka pada hasilnya', 3],
      ['Hanya menggunakan AI untuk memeriksa ejaan pada naskah publik yang sudah disetujui', 4],
    ],
    'Adaptasi TIK modern menuntut keseimbangan antara inovasi produktivitas, kepatuhan keamanan data, dan verifikasi manusia (human-in-the-loop).'
  ),
  buildTkpQuestion(
    'tkp-029',
    'Adaptasi TIK',
    'Anda ditugaskan mengoperasikan aplikasi pelaporan keuangan baru yang panduannya baru saja diperbarui, namun jadwal pelatihan resmi baru dilaksanakan dua minggu lagi. Tindakan Anda adalah...',
    [
      ['Mempelajari buku panduan resmi dan video tutorial internal secara mandiri, mencoba di lingkungan uji coba (sandbox), serta mencatat pertanyaan untuk sesi pelatihan', 5],
      ['Menunda seluruh pekerjaan pelaporan hingga pelatihan resmi selesai dilaksanakan', 1],
      ['Meminta rekan dari unit lain mengerjakan seluruh laporan Anda sementara waktu', 2],
      ['Langsung menginput data produksi secara coba-coba tanpa membaca panduan terlebih dahulu', 3],
      ['Membaca sekilas daftar isi panduan dan menunggu jadwal pelatihan resmi', 4],
    ],
    'Kemandirian belajar teknologi melalui dokumentasi resmi dan uji coba aman mempercepat kesiapan kerja tanpa menimbulkan risiko pada data asli.'
  ),
  buildTkpQuestion(
    'tkp-030',
    'Adaptasi TIK',
    'Untuk menjaga keamanan akun sistem informasi kepegawaian dan layanan publik yang Anda kelola sehari-hari, kebiasaan digital terbaik yang wajib Anda lakukan adalah...',
    [
      ['Menggunakan kata sandi kuat yang unik, mengaktifkan autentikasi dua faktor (2FA), dan selalu mengunci layar komputer saat meninggalkan meja kerja', 5],
      ['Menempelkan catatan kata sandi di pinggir monitor agar mudah diingat seluruh tim', 1],
      ['Menggunakan satu kata sandi sederhana yang sama untuk semua akun kantor dan pribadi', 2],
      ['Mengganti kata sandi hanya ketika sistem memaksa pembaruan otomatis', 3],
      ['Menjaga kerahasiaan kata sandi sendiri namun membiarkan komputer tetap terbuka saat makan siang', 4],
    ],
    'Kebersihan siber (cyber hygiene) seperti kata sandi unik, 2FA, dan penguncian perangkat adalah standar wajib ASN di era digital.'
  ),

  // Profesionalisme (8 soal)
  buildTkpQuestion(
    'tkp-031',
    'Profesionalisme',
    'Anda sedang mengerjakan dua tugas penting dengan tenggat waktu yang berdekatan: laporan bulanan rutin dan permintaan data mendesak dari pimpinan untuk rapat lintas kementerian sore ini. Langkah terbaik Anda adalah...',
    [
      ['Menyusun skala prioritas berdasarkan urgensi dan dampak, mengomunikasikan estimasi waktu penyelesaian kedua tugas kepada pimpinan, lalu menuntaskan data rapat sore terlebih dahulu tanpa menelantarkan laporan rutin', 5],
      ['Mengerjakan laporan bulanan terlebih dahulu karena sudah ada dalam jadwal awal meskipun data rapat terlewat', 2],
      ['Mengerjakan keduanya tergesa-gesa tanpa pemeriksaan ulang sehingga banyak kesalahan ketik', 1],
      ['Menyerahkan salah satu tugas kepada rekan magang tanpa memberi arahan atau pengawasan', 3],
      ['Langsung mengerjakan permintaan mendesak pimpinan tanpa memberitahu status laporan bulanan', 4],
    ],
    'Profesionalisme tercermin dari manajemen prioritas yang terukur, komunikasi transparan mengenai tenggat waktu, dan penjagaan mutu hasil kerja.'
  ),
  buildTkpQuestion(
    'tkp-032',
    'Profesionalisme',
    'Hasil kajian yang telah Anda susun selama sepekan mendapat banyak catatan revisi dari atasan karena pendekatan analisisnya dinilai kurang tajam. Reaksi paling profesional adalah...',
    [
      ['Menerima masukan dengan sikap terbuka, meminta klarifikasi pada poin yang perlu diperdalam, dan segera menyempurnakan kajian tepat waktu', 5],
      ['Merasa kecewa dan membela diri bahwa data yang tersedia memang terbatas', 2],
      ['Memperbaiki sekadarnya saja karena merasa usaha sebelumnya tidak dihargai', 1],
      ['Mengiyakan semua catatan revisi tanpa menanyakan bagian yang belum Anda pahami', 3],
      ['Mempelajari catatan revisi secara mandiri lalu menyerahkan perbaikan sesuai pemahaman sendiri', 4],
    ],
    'Keterbukaan terhadap umpan balik konstruktif dan komitmen meningkatkan kualitas hasil kerja merupakan ciri utama ASN profesional.'
  ),
  buildTkpQuestion(
    'tkp-033',
    'Profesionalisme',
    'Anda memiliki urusan keluarga yang cukup mendesak pada hari kerja, sementara pada hari yang sama Anda dijadwalkan menjadi narasumber rapat teknis penting. Tindakan Anda adalah...',
    [
      ['Menilai tingkat kedaruratan urusan keluarga; jika memang tidak dapat ditunda, segera mengajukan izin resmi kepada atasan sambil menyiapkan materi lengkap dan menunjuk pengganti yang kompeten agar rapat tetap berjalan lancar', 5],
      ['Langsung tidak masuk kerja tanpa kabar dan baru menjelaskan keesokan harinya', 1],
      ['Tetap menghadiri rapat sambil terus menerima telepon pribadi di tengah pemaparan', 2],
      ['Membatalkan rapat teknis secara sepihak melalui pesan singkat satu jam sebelum mulai', 3],
      ['Meminta izin atasan pada pagi hari tanpa menyiapkan bahan paparan bagi pengganti', 4],
    ],
    'Tanggung jawab profesional tetap memastikan kesinambungan tugas organisasi melalui komunikasi resmi dan serah terima materi yang rapi.'
  ),
  buildTkpQuestion(
    'tkp-034',
    'Profesionalisme',
    'Di unit kerja Anda, sebagian rekan terbiasa datang terlambat 15–20 menit dari jam masuk kerja karena absensi jarang diperiksa langsung oleh pimpinan. Sikap Anda adalah...',
    [
      ['Tetap disiplin hadir tepat waktu sesuai aturan sebagai komitmen pribadi dan memberi teladan positif tanpa menghakimi rekan secara kasar', 5],
      ['Ikut datang terlambat agar dianggap kompak dengan lingkungan sekitar', 1],
      ['Menyindir rekan yang terlambat setiap pagi di grup pesan kantor', 2],
      ['Datang tepat waktu hanya pada hari Senin saat ada apel pagi', 3],
      ['Datang tepat waktu sambil menjaga jarak dari rekan-rekan yang sering terlambat', 4],
    ],
    'Disiplin mandiri dan konsistensi mematuhi peraturan meski tanpa pengawasan ketat adalah fondasi integritas dan profesionalisme.'
  ),
  buildTkpQuestion(
    'tkp-035',
    'Profesionalisme',
    'Anda diminta menangani jenis pekerjaan baru di luar latar belakang pendidikan Anda, namun masih berada dalam lingkup tugas jabatan unit kerja. Sikap yang paling tepat adalah...',
    [
      ['Menerima penugasan dengan antusias, segera mempelajari pedoman teknis yang berlaku, dan berkonsultasi dengan rekan berpengalaman agar target tercapai optimal', 5],
      ['Menolak tugas tersebut karena merasa bukan bidang keahlian Anda', 1],
      ['Menerima dengan berat hati dan mengerjakan semampunya tanpa berupaya belajar', 2],
      ['Meminta pindah unit kerja agar sesuai dengan jurusan kuliah Anda', 3],
      ['Menerima tugas tersebut sambil meminta batas waktu yang jauh lebih longgar dari standar', 4],
    ],
    'Kemauan terus belajar (growth mindset) dan tanggung jawab terhadap mandat organisasi menunjukkan profesionalisme yang adaptif.'
  ),
  buildTkpQuestion(
    'tkp-036',
    'Profesionalisme',
    'Saat menyusun laporan anggaran triwulanan, Anda menyadari adanya selisih perhitungan kecil yang luput dari pemeriksaan awal. Pimpinan sudah menunggu laporan tersebut untuk ditandatangani dalam 20 menit. Tindakan Anda adalah...',
    [
      ['Segera menelusuri penyebab selisih, memperbaikinya hingga akurat, dan menginformasikan secara jujur kepada pimpinan jika memerlukan tambahan beberapa menit untuk validasi final', 5],
      ['Menyerahkan laporan apa adanya karena selisihnya kecil dan berharap tidak terlihat', 1],
      ['Mengubah salah satu angka secara manual agar totalnya tampak cocok tanpa memeriksa bukti transaksi', 2],
      ['Menunda penyerahan laporan hingga besok tanpa memberi tahu pimpinan', 3],
      ['Menyerahkan laporan sambil menandai selisihnya agar diperiksa bagian keuangan nanti', 4],
    ],
    'Akurasi dan akuntabilitas tidak boleh dikorbankan demi kecepatan semu; transparansi dan koreksi segera menjaga kredibilitas laporan.'
  ),
  buildTkpQuestion(
    'tkp-037',
    'Profesionalisme',
    'Seorang rekan kerja sering mengajak Anda mengobrol tentang urusan pribadi selama jam kerja sehingga mengganggu konsentrasi penyelesaian target harian. Cara profesional menghadapinya adalah...',
    [
      ['Menyampaikan dengan ramah bahwa Anda perlu menyelesaikan target pekerjaan terlebih dahulu dan mengajaknya melanjutkan obrolan saat jam istirahat', 5],
      ['Mengikutinya mengobrol panjang lebar agar tidak dianggap sombong', 1],
      ['Mengusirnya dari meja kerja Anda dengan nada kesal', 2],
      ['Memasang earphone dan mengabaikannya sama sekali setiap kali ia menyapa', 3],
      ['Mendengarkan sambil tetap mengetik meskipun fokus pekerjaan menjadi terpecah', 4],
    ],
    'Komunikasi asertif yang santun menjaga batas profesional jam kerja sekaligus memelihara hubungan baik dengan rekan.'
  ),
  buildTkpQuestion(
    'tkp-038',
    'Profesionalisme',
    'Menjelang pemilihan kepala daerah, salah satu kerabat Anda mencalonkan diri dan meminta Anda membagikan poster kampanyenya di akun media sosial pribadi Anda. Sebagai ASN, sikap Anda adalah...',
    [
      ['Menolak dengan sopan sambil menjelaskan kewajiban netralitas ASN berdasarkan peraturan perundang-undangan serta tetap menjaga silaturahmi keluarga di luar aktivitas politik praktis', 5],
      ['Membagikannya sekali saja menggunakan akun pribadi karena tidak memakai seragam dinas', 1],
      ['Memberikan tanda suka (like) dan komentar dukungan pada unggahan kampanye tersebut', 2],
      ['Menolak tanpa memberi penjelasan sehingga menimbulkan kesalahpahaman keluarga', 4],
      ['Membuat akun anonim baru khusus untuk mendukung kerabat tersebut', 3],
    ],
    'Netralitas ASN adalah prinsip profesionalisme dan hukum yang mutlak, termasuk di ruang media sosial pribadi.'
  ),

  // Anti Radikalisme (7 soal)
  buildTkpQuestion(
    'tkp-039',
    'Anti Radikalisme',
    'Anda menemukan salah satu rekan kerja mulai sering membagikan konten di grup pesan internal kantor yang mengajak menolak dasar negara Pancasila dan menyebarkan kebencian terhadap kelompok lain. Tindakan yang paling tepat adalah...',
    [
      ['Mengingatkan secara bijak mengenai etika ASN dan kesetiaan pada Pancasila, tidak menyebarkan ulang konten tersebut, serta melaporkan secara resmi kepada atasan atau unit kepatuhan internal sesuai prosedur', 5],
      ['Mengabaikannya karena menganggap hal itu bagian dari kebebasan berpendapat pribadi', 2],
      ['Ikut berdebat keras dengan kata-kata kasar di grup kantor', 3],
      ['Menyimpan konten tersebut dan diam-diam membagikannya ke teman luar kantor untuk bahan gosip', 1],
      ['Menegur rekan tersebut secara pribadi namun tidak melaporkannya meski ia terus mengulanginya', 4],
    ],
    'Pencegahan radikalisme di lingkungan birokrasi menuntut sikap tegas menjaga ideologi Pancasila, edukasi persuasif, dan pelaporan berjenjang sesuai mekanisme resmi.'
  ),
  buildTkpQuestion(
    'tkp-040',
    'Anti Radikalisme',
    'Seorang kenalan mengajak Anda menghadiri forum diskusi tertutup yang materinya mempertanyakan keabsahan NKRI dan menyarankan pemaksaan kehendak dengan cara kekerasan demi perubahan sistem. Sikap Anda adalah...',
    [
      ['Menolak ajakan tersebut secara tegas, menegaskan komitmen Anda pada NKRI dan cara damai konstitusional, serta mengedukasi secara santun bahaya paham ekstremisme kekerasan', 5],
      ['Menghadirinya sekali karena penasaran ingin tahu isi diskusinya', 2],
      ['Menyetujui ajakannya agar tidak merusak pertemanan lama', 1],
      ['Menolak dengan alasan sibuk tanpa menyampaikan sikap yang jelas', 4],
      ['Mengabaikan pesannya tanpa membalas apa pun', 3],
    ],
    'Ketegasan sikap menolak paham ekstremisme kekerasan dan kesetiaan pada konstitusi NKRI merupakan benteng utama anti radikalisme.'
  ),
  buildTkpQuestion(
    'tkp-041',
    'Anti Radikalisme',
    'Dalam sebuah pelatihan wawasan kebangsaan, muncul peserta yang berpendapat bahwa keberagaman agama dan budaya di Indonesia justru menjadi sumber perpecahan sehingga perlu diseragamkan. Tanggapan konstruktif Anda adalah...',
    [
      ['Menjelaskan dengan tenang bahwa keberagaman adalah kekayaan dan realitas bangsa Indonesia yang dipersatukan oleh Pancasila dan Bhinneka Tunggal Ika melalui dialog serta keadilan hukum', 5],
      ['Membiarkan pendapat tersebut berlalu agar diskusi cepat berakhir', 2],
      ['Menyetujui sebagian pendapatnya agar tidak terjadi perbedaan pandangan', 1],
      ['Melabeli peserta tersebut sebagai radikal di hadapan seluruh forum tanpa argumen', 3],
      ['Menyampaikan bahwa keberagaman sudah diatur undang-undang sehingga tidak perlu dibahas lagi', 4],
    ],
    'Narasi moderasi dan argumentasi kebangsaan yang tenang serta inklusif jauh lebih efektif meredam benih intoleransi daripada pembiaran atau pelabelan emosional.'
  ),
  buildTkpQuestion(
    'tkp-042',
    'Anti Radikalisme',
    'Sebagai panitia kegiatan kepemudaan di lingkungan masyarakat, Anda melihat adanya potensi masuknya narasi intoleran melalui media sosial di kalangan remaja setempat. Langkah preventif terbaik adalah...',
    [
      ['Menginisiasi kegiatan literasi digital, dialog lintas komunitas, dan konten kreatif bertema persatuan serta toleransi bersama tokoh masyarakat setempat', 5],
      ['Melarang remaja menggunakan media sosial sama sekali', 2],
      ['Menunggu sampai terjadi konflik nyata baru berkoordinasi dengan aparat', 1],
      ['Membagikan artikel panjang tentang bahaya radikalisme sekali saja di grup RT', 4],
      ['Mengimbau orang tua mengawasi anak masing-masing tanpa program bersama', 3],
    ],
    'Pencegahan radikalisme paling efektif dilakukan melalui penguatan literasi digital, ruang dialog inklusif, dan pemberdayaan komunitas secara kolaboratif.'
  ),
  buildTkpQuestion(
    'tkp-043',
    'Anti Radikalisme',
    'Anda menerima pesan berantai berisi provokasi yang menyudutkan kelompok agama tertentu terkait sebuah peristiwa kriminal yang belum jelas kebenarannya. Tindakan paling tepat adalah...',
    [
      ['Memeriksa fakta melalui sumber berita kredibel dan kanal cek fakta resmi, tidak meneruskan pesan provokatif, serta meluruskan informasi secara tenang bila pesan tersebut beredar di grup Anda', 5],
      ['Langsung meneruskannya ke grup lain disertai pesan "mohon dicek kebenarannya"', 2],
      ['Mempercayainya begitu saja karena dikirim oleh orang yang Anda kenal baik', 1],
      ['Menghapus pesan tersebut tanpa ikut menyebarkannya', 4],
      ['Menyimpannya sementara untuk melihat reaksi orang lain terlebih dahulu', 3],
    ],
    'Memutus rantai provokasi SARA, melakukan cek fakta, dan memberikan klarifikasi menyejukkan mencegah polarisasi sosial.'
  ),
  buildTkpQuestion(
    'tkp-044',
    'Anti Radikalisme',
    'Seorang rekan kerja baru terlihat mulai menarik diri dari seluruh kegiatan sosial kantor dan menolak bekerja sama dengan rekan yang berbeda keyakinan. Sebagai sesama rekan kerja, pendekatan awal yang paling bijaksana adalah...',
    [
      ['Mendekatinya secara personal dengan hangat, membuka komunikasi yang tidak menghakimi, mengajak berkolaborasi dalam tugas bersama, dan berkoordinasi dengan pimpinan bila sikap penolakan mengganggu layanan', 5],
      ['Menjauhinya balik agar ia merasakan dampak sikap eksklusifnya', 1],
      ['Membicarakan perilakunya di belakang bersama rekan-rekan lain', 2],
      ['Membiarkannya bekerja sendiri selama target pekerjaannya selesai', 3],
      ['Langsung menegurnya keras di tengah rapat unit agar berubah', 4],
    ],
    'Pendekatan persuasif dan inklusif merangkul rekan agar kembali terbuka dalam lingkungan kerja majemuk, sekaligus tetap menjaga standar profesional bila diperlukan.'
  ),
  buildTkpQuestion(
    'tkp-045',
    'Anti Radikalisme',
    'Dalam menjalankan tugas pelayanan publik, seseorang menilai kebijakan pemerintah tertentu masih memiliki kekurangan. Sikap warga negara dan ASN yang sejalan dengan semangat demokrasi serta anti radikalisme adalah...',
    [
      ['Menyalurkan kritik dan usulan perbaikan secara objektif, santun, dan melalui saluran konstitusional atau mekanisme evaluasi resmi tanpa memicu kebencian maupun kekerasan', 5],
      ['Mengajak masyarakat memboikot seluruh aturan negara karena satu kebijakan dianggap kurang tepat', 1],
      ['Menyebarkan informasi yang dibesar-besarkan agar kebijakan segera dibatalkan', 2],
      ['Menyimpan masukan sendiri karena merasa kritik tidak pernah didengar', 3],
      ['Menyampaikan keluhan secara emosional di kolom komentar media sosial', 4],
    ],
    'Demokrasi konstitusional membuka ruang evaluasi dan perbaikan kebijakan secara damai, objektif, dan beradab—berlawanan dengan radikalisme yang menolak sistem secara destruktif.'
  ),
];
