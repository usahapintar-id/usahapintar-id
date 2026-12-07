import {
  BATAS_LULUS_KUIS,
  type AcademyBadge,
  type AcademyLesson,
  type AcademyLessonContent,
  type AcademyModule,
  type AcademyQuiz,
  type AcademyTrack,
} from "@/lib/academy";

export interface AcademyCurriculumBundle {
  tracks: Omit<AcademyTrack, "createdAt" | "updatedAt">[];
  modules: Omit<AcademyModule, "createdAt" | "updatedAt">[];
  lessons: Omit<AcademyLesson, "createdAt" | "updatedAt">[];
  contents: Omit<AcademyLessonContent, "updatedAt">[];
  quizzes: Omit<AcademyQuiz, "updatedAt">[];
  badges: Omit<AcademyBadge, "createdAt" | "updatedAt">[];
}

export const MULAI_LESSON_IDS = [
  "mulai-mengenal-dunia-usaha",
  "mulai-menemukan-ide-usaha",
  "mulai-mengenali-pelanggan-pasar",
  "mulai-analisis-peluang-usaha",
  "mulai-modal-dan-persiapan",
  "mulai-menghitung-hpp",
  "mulai-menentukan-harga-jual",
];

export const KEMBANG_LESSON_IDS = [
  "kembang-ramai-belum-untung",
  "kembang-pisah-uang-usaha",
  "kembang-biaya-dan-keuntungan",
  "kembang-arus-kas-utang-piutang",
  "kembang-pengelolaan-stok",
  "kembang-strategi-penjualan",
  "kembang-pengembangan-usaha",
];

/**
 * ID draft lama yang dibersihkan saat admin menyinkronkan kurikulum final
 * agar tidak menimbulkan duplikasi modul/materi/badge di Firestore.
 * Koleksi progres peserta, kuis, dan sertifikat tidak pernah dihapus.
 */
export const LEGACY_ACADEMY_IDS_TO_CLEAN = {
  modules: [
    "modul-mulai-fondasi",
    "modul-mulai-harga-pasar",
    "modul-kembang-operasional",
    "modul-kembang-pertumbuhan",
  ],
  lessons: [
    "mulai-memulai-pemasaran",
    "kembang-fondasi-umkm",
    "kembang-pengelolaan-keuangan",
    "kembang-hpp-dan-harga-jual",
    "kembang-pemasaran-digital",
  ],
  badges: [
    "badge-perintis-fondasi",
    "badge-lulus-mulai-usaha",
    "badge-pengelola-rapi",
    "badge-umkm-naik-kelas",
  ],
};

export const KURIKULUM_AWAL_CUANKIT: AcademyCurriculumBundle = {
  tracks: [
    {
      id: "mulai-usaha",
      slug: "mulai-usaha",
      title: "Mulai Usaha",
      subtitle: "Panduan praktis untuk calon wirausaha dan pemula dari nol",
      description:
        "Memahami dasar kewirausahaan, menemukan ide dari masalah sekitar, mengenali pelanggan, mengukur peluang, menyiapkan modal, menghitung HPP, hingga menentukan harga jual yang sehat.",
      targetAudience: "Calon wirausaha & pemula dari nol",
      order: 1,
      requiredLessonIds: MULAI_LESSON_IDS,
      isPublished: true,
    },
    {
      id: "kembangkan-usaha",
      slug: "kembangkan-usaha",
      title: "Kembangkan Usaha",
      subtitle: "Pengelolaan kas, biaya, stok, penjualan, dan ekspansi UMKM",
      description:
        "Menjawab jebakan usaha ramai tapi minim laba, memisahkan uang pribadi dan toko, mengendalikan arus kas dan stok, menaikkan penjualan, hingga merencanakan pengembangan bertahap.",
      targetAudience: "Pelaku UMKM yang sudah berjalan",
      order: 2,
      requiredLessonIds: KEMBANG_LESSON_IDS,
      isPublished: true,
    },
  ],
  modules: [
    {
      id: "modul-mulai-dunia-usaha",
      trackId: "mulai-usaha",
      title: "Modul 1: Mengenal Dunia Usaha",
      description:
        "Membangun pemahaman dasar berwirausaha, menggali ide dari masalah nyata, serta memetakan calon pelanggan dan daya belinya.",
      order: 1,
      lessonIds: MULAI_LESSON_IDS.slice(0, 3),
      isPublished: true,
    },
    {
      id: "modul-mulai-fondasi-usaha",
      trackId: "mulai-usaha",
      title: "Modul 2: Membangun Fondasi Usaha",
      description:
        "Mengukur peluang dan risiko pasar, menghitung kebutuhan modal dan biaya operasional, menyusun HPP akurat, serta menetapkan harga jual.",
      order: 2,
      lessonIds: MULAI_LESSON_IDS.slice(3),
      isPublished: true,
    },
    {
      id: "modul-kembang-fondasi-umkm",
      trackId: "kembangkan-usaha",
      title: "Modul 1: Fondasi Pengelolaan UMKM",
      description:
        "Membedah penyebab omzet besar tidak selalu berujung laba, menertibkan pemisahan kas pribadi-usaha, dan menghitung keuntungan bersih.",
      order: 3,
      lessonIds: KEMBANG_LESSON_IDS.slice(0, 3),
      isPublished: true,
    },
    {
      id: "modul-kembang-kelola-usaha",
      trackId: "kembangkan-usaha",
      title: "Modul 2: Mengelola dan Mengembangkan Usaha",
      description:
        "Mengendalikan arus kas serta utang-piutang, menjaga ketersediaan stok barang, meningkatkan pembelian ulang, dan mengukur kesiapan ekspansi.",
      order: 4,
      lessonIds: KEMBANG_LESSON_IDS.slice(3),
      isPublished: true,
    },
  ],
  lessons: [
    // =========================================================================
    // JALUR 1: MULAI USAHA (1-3 Gratis, 4-7 Pro)
    // =========================================================================
    {
      id: "mulai-mengenal-dunia-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      title: "Memahami Dasar-Dasar Kewirausahaan",
      summary:
        "Memahami arti wirausaha, karakter pengelola usaha yang tahan uji, serta perbedaan bekerja, berdagang, dan membangun usaha.",
      objective:
        "Peserta mampu membedakan peran pekerja, pedagang, dan pembangun usaha serta memahami alur dasar perputaran modal dan laba bersih.",
      order: 1,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/simulasi",
      toolLabel: "Coba Simulasi Usaha",
      illustrationKey: "business-map",
      isPublished: true,
    },
    {
      id: "mulai-menemukan-ide-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      title: "Menemukan Ide Usaha dari Masalah Sekitar",
      summary:
        "Mengidentifikasi kebutuhan nyata masyarakat dan mengubah keluhan sehari-hari di lingkungan sekitar menjadi peluang usaha realistis.",
      objective:
        "Peserta mampu menyaring ide usaha dari masalah harian sekitar yang sesuai dengan waktu, keahlian, dan ketersediaan modal awal.",
      order: 2,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/analisis-usaha",
      toolLabel: "Cek Ide di Analisis Usaha",
      illustrationKey: "idea-filter",
      isPublished: true,
    },
    {
      id: "mulai-mengenali-pelanggan-pasar",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      title: "Mengenali Pelanggan dan Pasar",
      summary:
        "Memahami siapa calon pembeli spesifik produk Anda, kebiasaan belanjanya, serta kisaran daya beli yang wajar di pasar target.",
      objective:
        "Peserta mampu menentukan segmen pelanggan utama berdasarkan kebutuhan, lokasi, kebiasaan belanja, dan kemampuan bayarnya.",
      order: 3,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/analisis-usaha",
      toolLabel: "Uji Target di Analisis Usaha",
      illustrationKey: "first-customers",
      isPublished: true,
    },
    {
      id: "mulai-analisis-peluang-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      title: "Menganalisis Peluang dan Risiko Usaha",
      summary:
        "Mengukur potensi pasar, membaca posisi pesaing, serta menyusun analisis kekuatan, kelemahan, peluang, dan ancaman sebelum keluar modal.",
      objective:
        "Peserta mampu menilai kelayakan sebuah rencana usaha menggunakan pengamatan pasar, pemetaan pesaing, SWOT sederhana, dan target impas.",
      order: 4,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/analisis-usaha",
      toolLabel: "Buka Analisis Usaha",
      illustrationKey: "opportunity-matrix",
      isPublished: true,
    },
    {
      id: "mulai-modal-dan-persiapan",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      title: "Menghitung Modal Awal dan Biaya Operasional",
      summary:
        "Membedakan modal investasi alat dan modal kerja putar, biaya tetap dan biaya variabel, serta menyiapkan dana cadangan usaha.",
      objective:
        "Peserta mampu menyusun rincian kebutuhan modal awal usaha kecil lengkap dengan biaya operasional dan cadangan pengaman bulan pertama.",
      order: 5,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/kalkulator-bep",
      toolLabel: "Hitung Balik Modal (BEP)",
      illustrationKey: "capital-split",
      isPublished: true,
    },
    {
      id: "mulai-menghitung-hpp",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      title: "Menghitung HPP Produk",
      summary:
        "Menghitung Harga Pokok Produksi (HPP) per unit secara lengkap dari bahan baku, tenaga kerja langsung, kemasan, hingga overhead produksi.",
      objective:
        "Peserta mampu menghitung total biaya produksi satu batch dan menentukan HPP akurat per satuan produk makanan maupun minuman.",
      order: 6,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Buka Kalkulator HPP CuanKit",
      illustrationKey: "hpp-breakdown",
      isPublished: true,
    },
    {
      id: "mulai-menentukan-harga-jual",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      title: "Menentukan Harga Jual dan Menghitung Keuntungan",
      summary:
        "Memahami perbedaan HPP, harga jual, laba, dan margin untuk menetapkan harga jual yang rasional, kompetitif, dan tahan biaya promo.",
      objective:
        "Peserta mampu menyimulasikan harga jual sehat yang menutup HPP serta biaya operasional sekaligus menyisakan keuntungan per unit.",
      order: 7,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Simulasikan di Kalkulator HPP",
      illustrationKey: "pricing-ladder",
      isPublished: true,
    },

    // =========================================================================
    // JALUR 2: KEMBANGKAN USAHA (1-3 Gratis, 4-7 Pro)
    // =========================================================================
    {
      id: "kembang-ramai-belum-untung",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-fondasi-umkm",
      title: "Mengapa Usaha Ramai Belum Tentu Untung?",
      summary:
        "Membedakan omzet dari keuntungan bersih serta mengenali kesalahan umum pengelola UMKM yang membuat toko ramai namun kas tetap tipis.",
      objective:
        "Peserta mampu mengidentifikasi kebocoran laba pada usaha yang terlihat laris dan membiasakan pencatatan transaksi harian.",
      order: 8,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/generator-nota",
      toolLabel: "Catat Transaksi di Generator Nota",
      illustrationKey: "business-map",
      isPublished: true,
    },
    {
      id: "kembang-pisah-uang-usaha",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-fondasi-umkm",
      title: "Memisahkan Uang Pribadi dan Uang Usaha",
      summary:
        "Memahami bahaya mencampur dompet rumah tangga dengan kas usaha serta cara praktis menerapkan gaji pemilik dan pencatatan harian.",
      objective:
        "Peserta mampu menerapkan pemisahan rekening atau dompet usaha secara disiplin agar modal kerja tidak terpakai keperluan pribadi.",
      order: 9,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/buku-kas",
      toolLabel: "Buka Buku Kas CuanKit",
      illustrationKey: "umkm-pillars",
      isPublished: true,
    },
    {
      id: "kembang-biaya-dan-keuntungan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-fondasi-umkm",
      title: "Mengenali Biaya dan Menghitung Keuntungan Usaha",
      summary:
        "Mengelompokkan biaya tetap dan biaya variabel serta menghitung omzet, laba kotor, dan laba bersih bulanan dengan tepat.",
      objective:
        "Peserta mampu menyusun perhitungan keuntungan bulanan usaha secara runtut untuk mengetahui posisi untung atau rugi yang sebenarnya.",
      order: 10,
      tier: "gratis",
      durationMinutes: 5,
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Evaluasi Biaya di Kalkulator HPP",
      illustrationKey: "margin-tuning",
      isPublished: true,
    },
    {
      id: "kembang-arus-kas-utang-piutang",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      title: "Mengelola Arus Kas dan Utang-Piutang",
      summary:
        "Membaca aliran kas masuk dan keluar secara riil, menertibkan tagihan tempo pelanggan (piutang), dan menjaga jadwal bayar ke pemasok.",
      objective:
        "Peserta mampu mencegah defisit uang tunai akibat piutang macet serta menjaga keseimbangan kas masuk dan kewajiban utang usaha.",
      order: 11,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/buku-kas",
      toolLabel: "Buka Buku Kas CuanKit",
      illustrationKey: "cashflow-loop",
      isPublished: true,
    },
    {
      id: "kembang-pengelolaan-stok",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      title: "Mengelola Persediaan dan Stok Barang",
      summary:
        "Mencatat mutasi barang masuk dan keluar, menerapkan aturan FIFO, serta menghitung batas stok minimum agar tidak kehabisan atau menumpuk.",
      objective:
        "Peserta mampu menjaga ketersediaan barang terlaris sekaligus membebaskan modal usaha dari barang yang mengendap terlalu lama.",
      order: 12,
      tier: "pro",
      durationMinutes: 4,
      toolHref: "/stok",
      toolLabel: "Buka Manajemen Stok CuanKit",
      illustrationKey: "stock-alert",
      isPublished: true,
    },
    {
      id: "kembang-strategi-penjualan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      title: "Strategi Meningkatkan Penjualan dan Mendapatkan Pelanggan",
      summary:
        "Memahami perilaku pembeli, merancang promosi terukur tanpa perang harga, serta mendorong pembelian ulang lewat katalog digital rapi.",
      objective:
        "Peserta mampu meningkatkan rata-rata nilai order dan frekuensi belanja ulang pelanggan menggunakan katalog digital dan layanan purna jual.",
      order: 13,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/katalog",
      toolLabel: "Buka Katalog Digital CuanKit",
      illustrationKey: "sales-funnel",
      isPublished: true,
    },
    {
      id: "kembang-pengembangan-usaha",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      title: "Mengembangkan Usaha Secara Bertahap",
      summary:
        "Mengukur indikator kesehatan keuangan sebelum ekspansi, menguji kenaikan biaya tetap, dan mengelola risiko saat memperbesar skala usaha.",
      objective:
        "Peserta mampu mengambil keputusan ekspansi usaha secara terukur berdasarkan data laporan keuangan, kapasitas, dan dana cadangan.",
      order: 14,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/laporan",
      toolLabel: "Cek Laporan Keuangan CuanKit",
      illustrationKey: "scale-roadmap",
      isPublished: true,
    },
  ],

  // ===========================================================================
  // KONTEN LENGKAP 14 MATERI (Mikrolearning 3-5 menit, terstruktur, studi kasus)
  // ===========================================================================
  contents: [
    // 1. Memahami Dasar-Dasar Kewirausahaan
    {
      lessonId: "mulai-mengenal-dunia-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "business-map",
      illustrationTitle: "Siklus Dasar Keuangan Wirausaha",
      illustrationCaption:
        "Uang hasil penjualan (omzet) harus dipotong modal bahan dan biaya operasional lebih dulu sebelum menjadi laba bersih.",
      toolHref: "/simulasi",
      toolLabel: "Coba Simulasi Usaha",
      sections: [
        {
          heading: "Pengertian Wirausaha dan Karakteristiknya",
          body: "Wirausaha adalah seseorang yang melihat kebutuhan di masyarakat, lalu menghadirkan produk atau jasa untuk menjawab kebutuhan tersebut sambil mengelola modal, proses kerja, dan risikonya secara mandiri. Berwirausaha bukan berarti harus punya modal besar atau langsung membuka toko megah, melainkan mampu menciptakan nilai yang membuat pembeli bersedia membayar secara sukarela.",
          bullets: [
            "Peka membaca kebutuhan nyata orang di sekitar, bukan sekadar ikut-ikutan tren sesaat.",
            "Berani mengambil risiko secara terukur dengan menghitung biaya dan batas rugi sebelum bergerak.",
            "Disiplin mencatat uang masuk dan uang keluar karena angka adalah kompas utama usaha.",
            "Siap belajar dan memperbaiki produk dari masukan pelanggan pertama.",
          ],
        },
        {
          heading: "Perbedaan Bekerja, Berdagang, dan Membangun Usaha",
          body: "Ketiga aktivitas ini sama-sama halal dan mulia, tetapi memiliki pola penghasilan dan cara pengelolaan yang berbeda. Memahami perbedaannya membantu Anda menyiapkan mental dan pencatatan sejak awal.",
          bullets: [
            "Bekerja (karyawan): menukar waktu dan keahlian untuk menerima gaji tetap dari pemberi kerja tanpa menanggung modal usaha maupun risiko barang tidak laku.",
            "Berdagang: membeli barang jadi dari pemasok lalu menjualnya kembali untuk memperoleh selisih harga; keuntungan sangat bergantung pada kecepatan jual-beli harian.",
            "Membangun usaha: menata produk, standar mutu, pemasaran, pembukuan, dan sistem kerja yang rapi sehingga usaha bisa terus berputar bahkan berkembang bertahap.",
          ],
        },
        {
          heading: "Contoh Penerapan dalam Kehidupan Usaha",
          body: "Seorang mahasiswa atau ibu rumah tangga yang menitipkan 30 bungkus keripik tempe ke kantin sekolah adalah pedagang pemula. Ketika ia mulai mengemas ulang produk dengan merek sendiri, menghitung HPP lengkap dengan plastik dan ongkos kirim, mencatat modal putar di buku kas, serta merekrut tetangga untuk membantu produksi saat pesanan naik, ia sudah mulai membangun fondasi usaha.",
          bullets: [
            "Tidak mencampur uang belanja rumah tangga dengan uang hasil jualan hari itu.",
            "Menghitung modal bahan baku, kemasan, dan gas sebelum membelanjakan keuntungan.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Berhasil atau tidaknya sebuah usaha rintisan tidak ditentukan oleh seberapa ramai orang melihatnya di hari pertama, melainkan oleh disiplin Anda menjaga modal tetap berputar, memahami angka omzet vs laba, dan konsisten memberi nilai terbaik bagi pelanggan.",
          bullets: [
            "Omzet adalah total uang penjualan masuk, bukan uang keuntungan yang bebas langsung dibelanjakan.",
            "Mulailah dari skala kecil yang risikonya sanggup Anda kendalikan dengan tenang.",
          ],
        },
      ],
      caseStudy: {
        title: "Gerobak Gorengan & Teh Hangat Mas Dika",
        businessType: "Kuliner Harian Skala Mikro",
        scenario:
          "Mas Dika membuka lapak gorengan sore di depan minimarket dengan membawa modal putar harian dari tabungan pribadi.",
        calculation:
          "Dalam satu sore, Mas Dika menjual 120 gorengan @ Rp 2.000 (Rp 240.000) dan 40 gelas teh hangat @ Rp 3.000 (Rp 120.000), sehingga total omzet = Rp 360.000. Biaya bahan & minyak Rp 185.000 ditambah kemasan, gas, dan porsi sewa harian Rp 45.000 (total biaya Rp 230.000). Sisa laba bersihnya Rp 360.000 - Rp 230.000 = Rp 130.000.",
        takeaway:
          "Mas Dika wajib menyisihkan Rp 230.000 lebih dulu sebagai modal belanja esok hari. Hanya porsi laba bersih Rp 130.000 (atau sebagiannya) yang boleh diambil sebagai penghasilan pribadi.",
      },
    },

    // 2. Menemukan Ide Usaha dari Masalah Sekitar
    {
      lessonId: "mulai-menemukan-ide-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "idea-filter",
      illustrationTitle: "Menyaring Ide Usaha dari Masalah Nyata",
      illustrationCaption:
        "Ide paling potensial mempertemukan keluhan berulang warga sekitar, kemampuan eksekusi Anda, dan risiko modal yang terjangkau.",
      toolHref: "/analisis-usaha",
      toolLabel: "Cek Ide di Analisis Usaha",
      sections: [
        {
          heading: "Mengidentifikasi Kebutuhan dan Keluhan Masyarakat",
          body: "Banyak calon wirausaha bingung mencari ide karena merasa harus menciptakan produk yang belum pernah ada di dunia. Padahal, mayoritas UMKM yang bertahan lama justru lahir dari pengamatan sederhana terhadap kerepotan orang-orang di sekitar rumah, kantor, sekolah, atau grup warga.",
          bullets: [
            "Kebutuhan yang memakan waktu: orang ingin sesuatu yang praktis, misalnya lauk matang atau laundry lipat rapi.",
            "Kebutuhan yang sulit dijangkau: barang harian ada, tetapi toko terdekat jauh atau baru buka siang hari.",
            "Masalah kualitas dan kebersihan: pembeli ingin pilihan makanan rumahan yang lebih higienis atau takaran konsisten.",
          ],
        },
        {
          heading: "Mengubah Masalah Menjadi Peluang Usaha Terukur",
          body: "Tidak semua masalah otomatis layak dijadikan usaha. Setelah menemukan keluhan nyata di sekitar, saring ide tersebut melalui tiga pertanyaan praktis agar Anda tidak salah langkah pada minggu pertama.",
          bullets: [
            "Apakah keluhan ini terjadi berulang kali (harian/mingguan), bukan hanya setahun sekali?",
            "Apakah Anda sudah memiliki keahlian atau kemauan cepat untuk mengerjakannya dengan mutu baik?",
            "Dapatkah ide ini diuji dalam skala kecil (misal pre-order atau batch 15–25 unit) tanpa utang besar?",
          ],
        },
        {
          heading: "Contoh Menemukan Ide Usaha dari Lingkungan Sekitar",
          body: "Di lingkungan perumahan pekerja, banyak keluarga berangkat pagi sebelum pukul 07.00 dan tidak sempat menyiapkan bekal atau sarapan. Masalah ini dapat dijawab dengan paket sarapan praktis siap ambil pukul 06.00 atau pemesanan pre-order malam sebelumnya via WhatsApp warga.",
          bullets: [
            "Area kos mahasiswa: butuh jasa cuci sepatu cepat, cetak dokumen pagi hari, atau paket lauk hemat Rp 12.000–Rp 15.000.",
            "Area komplek keluarga: butuh jasa titip belanja pasar subuh, kue hantaran arisan, atau air galon antar cepat.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Ide usaha yang baik bukan yang paling rumit, melainkan yang memecahkan masalah nyata secara konsisten dan sanggup dijalankan dengan modal serta waktu yang Anda miliki saat ini.",
          bullets: [
            "Mulailah dengan 1–3 produk andalan dulu sebelum menambah banyak varian.",
            "Gunakan sistem pre-order pada tahap awal untuk menekan risiko barang tidak laku atau terbuang.",
          ],
        },
      ],
      caseStudy: {
        title: "Sarapan Pagi & Lauk Pre-Order Bu Wati",
        businessType: "Kuliner Rumahan Pre-Order",
        scenario:
          "Bu Wati melihat banyak tetangganya yang bekerja kantoran kerepotan menyiapkan sarapan sebelum berangkat pukul 06.30 WIB.",
        calculation:
          "Bu Wati membuka pre-order nasi uduk lauk telur balado untuk 25 porsi terlebih dahulu. Biaya bahan baku Rp 6.500/porsi (Rp 162.500) ditambah kotak makan dan sendok Rp 1.000/porsi (Rp 25.000), sehingga modal bahan + kemasan = Rp 187.500 (Rp 7.500/porsi). Dengan harga jual Rp 12.000/porsi, total omzet 25 porsi = Rp 300.000 dan laba kotor Rp 112.500 (sebelum biaya gas/listrik rumah).",
        takeaway:
          "Karena berbasis pre-order, seluruh 25 porsi habis dipesan sejak malam hari tanpa harus menyewa ruko dan tanpa risiko nasi terbuang.",
      },
    },

    // 3. Mengenali Pelanggan dan Pasar
    {
      lessonId: "mulai-mengenali-pelanggan-pasar",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "first-customers",
      illustrationTitle: "Memetakan Siapa Pembeli Utama Anda",
      illustrationCaption:
        "Menentukan target pembeli yang jelas membuat ukuran porsi, harga jual, jam buka, dan cara promosi jauh lebih tepat sasaran.",
      toolHref: "/analisis-usaha",
      toolLabel: "Uji Target di Analisis Usaha",
      sections: [
        {
          heading: "Mengapa Produk Tidak Bisa Dijual ke 'Semua Orang'?",
          body: "Jawaban 'target pembeli saya semua orang' sering membuat pelaku usaha bingung menentukan harga, kemasan, dan cara promosi. Pelajar SMA, pekerja kantoran, dan ibu rumah tangga memiliki prioritas belanja dan daya beli yang berbeda saat melihat produk yang sama.",
          bullets: [
            "Menentukan target pembeli bukan menolak pembeli lain, melainkan memfokuskan pesan agar pembeli utama cepat merasa cocok.",
            "Semakin jelas siapa calon pelanggan Anda, semakin mudah memilih lokasi, jam berjualan, dan kisaran harga yang pas.",
          ],
        },
        {
          heading: "Mengenali Kebutuhan, Kebiasaan, dan Daya Beli",
          body: "Sebelum meluncurkan produk, amati tiga hal penting dari calon pelanggan Anda: apa yang paling mereka cari, kapan serta bagaimana mereka biasa membeli, dan berapa harga yang membuat mereka langsung beli tanpa berpikir panjang.",
          bullets: [
            "Kebutuhan: apakah mereka mengejar harga hemat, porsi kenyang, tampilan rapi untuk hadiah, atau kecepatan pelayanan?",
            "Kebiasaan: jam berapa mereka ramai mencari produk? Apakah lebih suka bayar tunai, QRIS, atau pesan lewat WhatsApp?",
            "Daya beli: rentang harga wajar pengeluaran harian di lingkungan tersebut (misal jajan pelajar Rp 5.000–Rp 12.000 vs makan siang pekerja Rp 18.000–Rp 25.000).",
          ],
        },
        {
          heading: "Contoh Menentukan Target Pasar Produk Minuman",
          body: "Sebuah usaha es kopi susu memiliki dua pilihan pasar: dekat sekolah/kampus dengan daya beli harian Rp 10.000–Rp 14.000 atau dekat area perkantoran dengan daya beli Rp 18.000–Rp 24.000. Untuk area kampus, ukuran gelas 12 oz dengan harga Rp 12.000 dan pembayaran QRIS lebih cepat memicu pembelian harian dibanding memaksakan cup premium Rp 24.000.",
          bullets: [
            "Jika targetnya pekerja sibuk, sediakan paket pesan antar atau pre-order sebelum jam makan siang.",
            "Jika targetnya ibu rumah tangga untuk acara arisan, tonjolkan kemasan kotak rapi dan rasa konsisten.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Pelanggan membeli karena produk Anda sesuai kebutuhan dan nyaman di kantong mereka. Luangkan waktu mengamati dan mengobrol langsung dengan 10–15 calon pembeli di lingkungan target sebelum mencetak banyak kemasan atau menyewa tempat.",
          bullets: [
            "Kenali profil utama pembeli: usia/profesi, masalah utama, jam belanja, dan daya belinya.",
            "Sesuaikan ukuran porsi dan harga jual dengan daya beli pasar yang dituju, namun tetap di atas HPP.",
          ],
        },
      ],
      caseStudy: {
        title: "Penyesuaian Kemasan Es Kopi Dekat Kampus",
        businessType: "Minuman Kemasan",
        scenario:
          "Rama awalnya menjual es kopi botol 500 ml seharga Rp 25.000 di dekat area kos mahasiswa, namun hanya laku 6 botol per hari karena terlalu mahal untuk jajan harian.",
        calculation:
          "Setelah mengamati daya beli mahasiswa sekitar berada di kisaran Rp 10.000–Rp 13.000, Rama menghadirkan ukuran cup 12 oz (HPP Rp 6.000) dengan harga Rp 12.000. Penjualan naik menjadi rata-rata 45 cup per hari: omzet Rp 540.000 dan laba kotor Rp 6.000 x 45 = Rp 270.000 per hari (dibanding sebelumnya omzet Rp 150.000).",
        takeaway:
          "Menyelaraskan ukuran produk dengan daya beli nyata pelanggan membuat perputaran penjualan meningkat tanpa mengorbankan margin per unit.",
      },
    },

    // 4. Menganalisis Peluang dan Risiko Usaha (PRO)
    {
      lessonId: "mulai-analisis-peluang-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "opportunity-matrix",
      illustrationTitle: "Analisis Kelayakan, Pesaing & Titik Impas",
      illustrationCaption:
        "Uji keramaian lokasi, posisi pesaing, dan batas minimal penjualan (BEP) sebelum menaruh modal tetap yang besar.",
      toolHref: "/analisis-usaha",
      toolLabel: "Buka Analisis Usaha",
      sections: [
        {
          heading: "Mengukur Potensi Pasar & Mengamati Pesaing",
          body: "Peluang usaha yang bagus tetap berisiko macet jika jumlah pembeli di sekitar tidak cukup untuk menutup biaya bulanan Anda. Sebelum membayar sewa lapak atau membeli alat besar, lakukan pengamatan langsung minimal 2–3 hari di jam ramai dan jam sepi.",
          bullets: [
            "Hitung perkiraan orang yang melintas atau terjangkau secara online setiap hari (misal 200–300 orang di jam makan siang).",
            "Catat siapa pesaing terdekat (langsung maupun produk pengganti), berapa harga jual mereka, porsinya, dan apa yang dikeluhkan pembelinya.",
          ],
        },
        {
          heading: "Analisis Kekuatan, Kelemahan, Peluang, dan Ancaman (SWOT)",
          body: "SWOT sederhana membantu Anda melihat kondisi usaha secara jujur dari dua sisi: faktor internal yang bisa Anda kendalikan dan faktor eksternal dari pasar.",
          bullets: [
            "Kekuatan (Strength): hal unggul dari Anda, misalnya resep sambal khas, lokasi strategis bebas parkir, atau pelayanan cepat.",
            "Kelemahan (Weakness): keterbatasan internal, misalnya modal cadangan tipis, belum punya karyawan, atau produk tidak tahan lama.",
            "Peluang (Opportunity): celah dari luar, misalnya belum ada penjual menu makan siang di bawah Rp 20.000 di ruko sekitar.",
            "Ancaman (Threat): risiko eksternal seperti kenaikan harga bahan musiman, hujan deras untuk lapak terbuka, atau munculnya pesaing baru.",
          ],
        },
        {
          heading: "Contoh Analisis Usaha Makanan Sederhana & Titik Impas",
          body: "Setiap biaya sewa atau gaji bulanan menciptakan target minimal agar usaha tidak rugi, yang disebut titik impas atau Break-Even Point (BEP). Dengan membandingkan BEP terhadap potensi pasar nyata, Anda dapat melihat apakah risiko usaha masuk akal atau perlu diperkecil dulu skalanya.",
          bullets: [
            "Jika BEP menuntut 50 porsi/hari sedangkan estimasi pembeli yang mampir hanya 20 porsi/hari, kurangi biaya tetap dengan berjualan dari rumah atau sistem titip jual lebih dulu.",
            "Selalu siapkan rencana cadangan apabila musim hujan atau masa libur menurunkan kunjungan fisik.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Analisis peluang dan risiko bukan untuk menakut-nakuti pemula, melainkan agar Anda berani melangkah dengan perhitungan matang dan tidak mempertaruhkan seluruh tabungan pada tebakan semata.",
          bullets: [
            "Uji permintaan sebelum menyewa tempat mahal.",
            "Pastikan Anda memiliki pembeda yang jelas dan target BEP yang realistis dibanding jumlah calon pembeli.",
          ],
        },
      ],
      caseStudy: {
        title: "Analisis Usaha Rice Bowl Ayam Teriyaki Dekat Ruko",
        businessType: "Kuliner Makan Siang",
        scenario:
          "Bayu berencana menyewa teras kios di dekat deretan kantor dan tempat kursus dengan biaya sewa Rp 1.200.000/bulan serta listrik/kebersihan Rp 300.000/bulan (total biaya tetap Rp 1.500.000/bulan).",
        calculation:
          "Harga jual rice bowl direncanakan Rp 18.000/porsi dengan biaya bahan baku + kotak makan Rp 10.500/porsi, sehingga margin kontribusi per porsi = Rp 7.500. Maka BEP biaya tetap = Rp 1.500.000 / Rp 7.500 = 200 porsi/bulan (atau minimal 7 porsi/hari dalam 30 hari). Survei 3 hari menunjukkan 300 orang melintas setiap jam 11.30–14.00 dan penjual nasi terdekat mematok harga Rp 22.000–Rp 25.000.",
        takeaway:
          "Target impas 7 porsi/hari sangat realistis dibanding keramaian lokasi, dan celah harga Rp 18.000 memberi keunggulan pembeda yang jelas bagi pekerja mencari makan siang cepat.",
      },
    },

    // 5. Menghitung Modal Awal dan Biaya Operasional (PRO)
    {
      lessonId: "mulai-modal-dan-persiapan",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "capital-split",
      illustrationTitle: "Memisahkan Modal Investasi, Modal Kerja & Cadangan",
      illustrationCaption:
        "Alokasi modal yang seimbang mencegah usaha kehabisan napas saat penjualan minggu pertama masih bertumbuh.",
      toolHref: "/kalkulator-bep",
      toolLabel: "Hitung Balik Modal (BEP)",
      sections: [
        {
          heading: "Membedakan Modal Investasi dan Modal Kerja",
          body: "Banyak calon wirausaha hanya menghitung harga gerobak atau mesin saat menyebut 'modal', lalu kaget ketika tidak punya uang untuk membeli bahan baku minggu kedua. Modal awal usaha selalu terdiri dari dua pos utama ditambah dana cadangan.",
          bullets: [
            "Modal investasi: pembelian barang atau persiapan awal yang dipakai berulang dalam jangka panjang, seperti kompor, kulkas, timbangan, meja booth, atau renovasi ringan.",
            "Modal kerja: uang tunai yang berputar untuk belanja bahan baku awal, kemasan, biaya promosi perdana, serta ongkos operasional bulan pertama.",
            "Dana cadangan: penyangga kas (disarankan 15%–25% dari total modal) agar operasional tidak berhenti jika penjualan awal belum mencapai target.",
          ],
        },
        {
          heading: "Mengenali Biaya Tetap dan Biaya Variabel",
          body: "Dalam menyusun anggaran operasional bulanan, pisahkan biaya yang nilainya tetap berjalan meski toko sepi dari biaya yang hanya keluar ketika ada produksi atau penjualan.",
          bullets: [
            "Biaya tetap (Fixed Cost): sewa tempat, gaji karyawan tetap, kuota internet kasir, biaya listrik dasar, dan penyusutan alat.",
            "Biaya variabel (Variable Cost): bahan baku makanan/minuman, botol/kotak kemasan, plastik, gas produksi sesuai volume masak, serta komisi penjualan.",
          ],
        },
        {
          heading: "Contoh Perhitungan Modal Usaha Kecil",
          body: "Misalkan Anda ingin membuka usaha minuman kekinian skala booth lipat. Jangan menghabiskan seluruh dana Rp 4 juta hanya untuk membuat booth mewah. Pilih peralatan fungsional yang bersih dan awet sehingga porsi dana kerja dan cadangan tetap memadai.",
          bullets: [
            "Utamakan alat yang langsung memengaruhi kualitas produk dan kecepatan layanan.",
            "Jika modal sangat terbatas, sewa atau beli peralatan bekas layak pakai terlebih dahulu hingga penjualan terbukti stabil.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Menghitung modal awal secara menyeluruh membuat Anda tahu persis berapa uang yang dibutuhkan sebelum memulai, sekaligus menjadi dasar menghitung berapa lama modal investasi tersebut dapat kembali melalui Kalkulator BEP.",
          bullets: [
            "Total Modal Awal = Modal Investasi Alat + Modal Kerja Awal + Dana Cadangan Operasional.",
            "Jangan pernah memulai usaha dengan 100% modal habis di peralatan tanpa sisa uang putar.",
          ],
        },
      ],
      caseStudy: {
        title: "Rincian Modal Booth Minuman Boba Modal Rp 4,1 Juta",
        businessType: "Booth Minuman Segar",
        scenario:
          "Nadia ingin memulai booth minuman di teras ruko dan menyusun anggaran modal awal agar siap beroperasi minimal satu bulan pertama dengan aman.",
        calculation:
          "Modal Investasi Alat: meja booth lipat Rp 950.000 + mesin cup sealer Rp 650.000 + blender & termos es Rp 600.000 = Rp 2.200.000. Modal Kerja Awal: bahan baku + cup/tutup untuk 200 porsi pertama (@ Rp 4.500 = Rp 900.000) + sewa teras & listrik bulan pertama Rp 900.000 = Rp 1.800.000 (atau bahan awal Rp 900.000 ditambah dana cadangan operasional/sewa Rp 1.000.000 = total modal Rp 4.100.000).",
        takeaway:
          "Dengan memisahkan Rp 2.200.000 alat, Rp 900.000 bahan awal, dan Rp 1.000.000 dana cadangan, Nadia tetap tenang membayar sewa dan belanja ulang bahan baku di minggu-minggu awal.",
      },
    },

    // 6. Menghitung HPP Produk (PRO)
    {
      lessonId: "mulai-menghitung-hpp",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "hpp-breakdown",
      illustrationTitle: "Tiga Unsur Utama Penyusun HPP Akurat",
      illustrationCaption:
        "HPP per unit berasal dari penjumlahan bahan baku, tenaga produksi langsung, dan overhead produksi dibagi jumlah unit layak jual.",
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Buka Kalkulator HPP CuanKit",
      sections: [
        {
          heading: "Pengertian Harga Pokok Produksi / Penjualan (HPP)",
          body: "Harga Pokok Produksi (HPP) adalah total biaya langsung dan tidak langsung di dapur atau ruang kerja untuk menghasilkan satu unit produk hingga siap diserahkan kepada pembeli. Tanpa mengetahui HPP yang akurat, Anda bisa mengira sedang untung padahal harga jual belum menutup biaya kemasan, tenaga, maupun gas.",
          bullets: [
            "HPP berbeda dengan biaya belanja bahan utama saja.",
            "HPP menjadi batas lantai harga paling bawah: menjual di bawah HPP berarti Anda menombok di setiap produk yang laku.",
          ],
        },
        {
          heading: "Menghitung Bahan Baku, Tenaga Kerja, dan Overhead",
          body: "Agar hitungan tidak meleset, biasakan mencatat biaya untuk satu kali masak atau satu kali pembuatan (1 batch), lalu jumlahkan ketiga komponen berikut:",
          bullets: [
            "Bahan baku & kemasan: seluruh bahan utama, bumbu, topping, saus, kotak/gelas, sedotan, plastik, dan stiker label.",
            "Tenaga kerja produksi: upah karyawan produksi per batch atau porsi nilai waktu kerja Anda sendiri (misalnya Rp 15.000 per batch agar tidak merasa kerja gratis selamanya).",
            "Overhead produksi: porsi gas elpiji, listrik oven/freezer/blender, air bersih, serta toleransi susut bahan (misal minyak menguap atau 1–2 kue retak yang tidak bisa dijual).",
          ],
        },
        {
          heading: "Menghitung HPP per Unit (Makanan & Minuman)",
          body: "Setelah seluruh biaya 1 batch terkumpul, bagilah dengan jumlah produk yang benar-benar layak dijual. Untuk mempermudah perhitungan rutin tiap resep, gunakan langsung fitur Kalkulator HPP CuanKit.",
          bullets: [
            "Rumus praktis: HPP per Unit = Total Biaya 1 Batch ÷ Jumlah Unit Layak Jual.",
            "Contoh minuman 1 batch 20 botol kopi susu (250 ml): bahan kopi/susu/gula aren Rp 104.000 + 20 botol & stiker Rp 36.000 + es/listrik/tenaga racik Rp 20.000 = Rp 160.000 ÷ 20 botol = HPP Rp 8.000/botol.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Semakin rinci Anda mencatat unsur bahan, kemasan, tenaga, dan overhead saat menghitung HPP, semakin sehat harga jual yang bisa Anda tentukan.",
          bullets: [
            "Jangan pernah melupakan biaya kemasan, sendok, kantong plastik, dan porsi gas dalam HPP.",
            "Masukkan semua rincian bahan ke Kalkulator HPP CuanKit dan simpan sebagai resep standar usaha Anda.",
          ],
        },
      ],
      caseStudy: {
        title: "Perhitungan HPP Brownies Kukus Bu Sari (1 Loyang = 16 Potong)",
        businessType: "Kue & Roti Rumahan",
        scenario:
          "Bu Sari ingin memastikan modal asli per potong brownies kukus sebelum mematok harga jual di warung dan WhatsApp.",
        calculation:
          "Bahan baku 1 loyang (tepung, cokelat batang, telur, gula, mentega, keju): Rp 58.000. Kemasan (kertas alas + dus mika satuan 16 pcs): Rp 14.000. Overhead gas/kukusan Rp 8.000 + ongkos tenaga produksi per loyang Rp 16.000 (total tenaga & overhead = Rp 24.000). Total biaya 1 loyang = Rp 58.000 + Rp 14.000 + Rp 24.000 = Rp 96.000. Dibagi 16 potong layak jual = HPP Rp 6.000/potong.",
        takeaway:
          "Jika Bu Sari dulu mengira modalnya hanya Rp 3.625 (bahan saja tanpa kemasan, tenaga, dan gas), ia kini sadar batas modal sesungguhnya adalah Rp 6.000/potong.",
      },
    },

    // 7. Menentukan Harga Jual dan Menghitung Keuntungan (PRO)
    {
      lessonId: "mulai-menentukan-harga-jual",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "pricing-ladder",
      illustrationTitle: "Struktur Harga Jual, Laba, dan Margin",
      illustrationCaption:
        "Harga jual yang sehat menutup HPP dan biaya operasional sekaligus memberi ruang untuk margin laba serta potongan komisi.",
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Simulasikan di Kalkulator HPP",
      sections: [
        {
          heading: "Memahami HPP, Harga Jual, Laba, dan Margin",
          body: "Banyak pelaku UMKM masih tertukar antara markup dan margin sehingga keliru memberi diskon. Mengetahui perbedaan keduanya menjaga usaha Anda tetap aman saat membuat promo.",
          bullets: [
            "Laba kotor per unit = Harga Jual - HPP. Contoh: harga jual Rp 20.000 dan HPP Rp 13.000 memberi laba kotor Rp 7.000.",
            "Markup dihitung dari HPP: Rp 7.000 ÷ Rp 13.000 = 53,8%.",
            "Margin kotor dihitung dari Harga Jual: Rp 7.000 ÷ Rp 20.000 = 35%. Saat memberi diskon, potongan diskon dihitung dari Harga Jual, bukan dari HPP!",
          ],
        },
        {
          heading: "Menentukan Harga Jual yang Rasional",
          body: "Harga jual tidak ditentukan dengan cara ikut-ikutan membanting harga pesaing termurah. Harga jual ideal mempertimbangkan tiga faktor sekaligus:",
          bullets: [
            "Lantai biaya: harga wajib di atas HPP ditambah alokasi biaya operasional (sewa, kuota, listrik toko).",
            "Nilai di mata pelanggan: rasa, keunikan kemasan, dan kecepatan layanan membenarkan harga yang layak.",
            "Ruang saluran jual: jika dijual lewat aplikasi pesan-antar berpotongan komisi 20% atau lewat reseller, siapkan harga khusus kanal tersebut agar laba bersih Anda tidak habis terpotong.",
          ],
        },
        {
          heading: "Contoh Simulasi Harga Jual & Menghitung Keuntungan",
          body: "Misalkan Anda menjual nasi bento seharga Rp 20.000 dengan HPP Rp 13.000 dan porsi biaya operasional Rp 2.000/boks. Laba kotor Anda Rp 7.000/boks, sedangkan laba bersih setelah biaya operasional Rp 5.000/boks (margin bersih 25%). Jika terjual 40 boks/hari dalam 25 hari kerja (1.000 boks), potensi laba bersih bulanan = Rp 5.000 x 1.000 = Rp 5.000.000 (sebelum biaya tak terduga).",
          bullets: [
            "Uji beberapa skenario margin langsung di Kalkulator HPP CuanKit sebelum mencetak daftar harga.",
            "Sediakan paket isi hemat (bundling) daripada sering memberi diskon eceran tanpa hitung margin.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Harga jual yang terlalu murah membuat Anda kelelahan bekerja tanpa sisa laba, sedangkan harga jual yang terlalu mahal tanpa nilai tambah membuat barang lambat laku. Temukan titik temu rasional berbasis data HPP dan kebutuhan pasar.",
          bullets: [
            "Selalu bedakan persentase markup (atas HPP) dan margin (atas harga jual).",
            "Sesuaikan harga di aplikasi pesan-antar agar potongan komisi tidak memakan keuntungan Anda.",
          ],
        },
      ],
      caseStudy: {
        title: "Simulasi Harga Jual Nasi Bento Langsung vs Aplikasi",
        businessType: "Kuliner Harian & Pesan Antar",
        scenario:
          "Dapur Kenyang memproduksi nasi bento dengan HPP Rp 13.000/boks dan alokasi operasional toko Rp 2.000/boks (total biaya penuh Rp 15.000/boks).",
        calculation:
          "Untuk pembelian langsung via WhatsApp/toko, harga ditetapkan Rp 20.000/boks -> laba kotor Rp 7.000 (margin kotor 35%) dan laba bersih Rp 5.000/boks (margin bersih 25%). Ketika masuk ke aplikasi pesan-antar yang memotong komisi 20%, jika tetap memakai harga Rp 20.000 maka uang masuk tinggal Rp 16.000 (laba turun menjadi Rp 1.000). Dengan menaikkan harga khusus aplikasi menjadi Rp 25.000, potongan 20% (Rp 5.000) menyisakan Rp 20.000 -> laba bersih tetap Rp 5.000/boks.",
        takeaway:
          "Membedakan struktur harga langsung dan aplikasi berpotongan komisi melindungi keuntungan usaha tanpa membebani pembeli langsung.",
      },
    },

    // =========================================================================
    // JALUR 2: KEMBANGKAN USAHA (8-10 Gratis, 11-14 Pro)
    // =========================================================================
    // 8. Mengapa Usaha Ramai Belum Tentu Untung?
    {
      lessonId: "kembang-ramai-belum-untung",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-fondasi-umkm",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "business-map",
      illustrationTitle: "Jebakan Omzet Besar vs Laba Bersih Tipis",
      illustrationCaption:
        "Antrean panjang hanya menghasilkan uang masuk (omzet). Laba baru terwujud jika harga jual sanggup menutup HPP dan semua biaya rutin.",
      toolHref: "/generator-nota",
      toolLabel: "Catat Transaksi di Generator Nota",
      sections: [
        {
          heading: "Perbedaan Mendasar Omzet dan Keuntungan",
          body: "Banyak pelaku UMKM merasa tenang ketika laci kasir penuh uang kertas setiap malam. Padahal, uang Rp 1.000.000 di laci kasir itu adalah omzet (penjualan kotor), bukan keuntungan. Jika modal barangnya Rp 780.000 dan biaya sewa serta listrik harian Rp 200.000, maka hasil bersih kerja seharian sebenarnya hanya Rp 20.000.",
          bullets: [
            "Omzet tinggi hanya membuktikan barang laku terjual, belum membuktikan usaha menghasilkan laba.",
            "Keuntungan bersih adalah sisa nyata setelah seluruh biaya bahan, susut, karyawan, sewa, dan listrik dibayar.",
          ],
        },
        {
          heading: "Kesalahan Umum Mengelola Uang Usaha",
          body: "Mengapa toko yang terlihat ramai pembeli sering kehabisan uang untuk kulakan atau malah berutang? Biasanya terdapat satu atau lebih kebocoran operasional berikut:",
          bullets: [
            "Menjual terlalu murah karena ikut perang harga tanpa menghitung ulang HPP sebenarnya.",
            "Banyak pengeluaran kecil tunai (plastik, es batu, parkir, pulsa, bensin) keluar dari laci tanpa pernah dicatat.",
            "Pembelian barang tidak terpantau dengan nota sehingga ada order yang lupa ditagih atau salah hitung kembalian.",
            "Memberikan promo gratis ongkir atau potongan besar-besaran tanpa memeriksa batas aman margin.",
          ],
        },
        {
          heading: "Contoh Usaha Ramai Tetapi Tidak Menghasilkan Laba",
          body: "Sebuah warung makan menjual paket hemat Rp 12.000 untuk menarik antrean panjang. Karena porsi nasi dan minyak goreng tidak ditakar standar, biaya bahan membengkak menjadi Rp 10.200/porsi. Dengan hanya Rp 1.800 margin kotor per porsi, penjualan 70 porsi hanya menyumbang Rp 126.000/hari—tidak cukup untuk membayar sewa kios dan gaji satu pegawai.",
          bullets: [
            "Biasakan menerbitkan nota untuk setiap transaksi atau rekap harian agar uang masuk dan item keluar selalu cocok.",
            "Evaluasi kembali takaran bahan dan harga jual setiap menu terlaris.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Ramai adalah langkah awal yang baik, tetapi usaha baru sehat apabila keramaian tersebut meninggalkan laba bersih positif. Mulai tertibkan bukti transaksi harian dengan Generator Nota dan periksa seluruh biaya agar kerja keras Anda tidak habis di jalan.",
          bullets: [
            "Jangan pernah menilai kesehatan usaha hanya dari ramainya pembeli atau besarnya omzet harian.",
            "Pastikan setiap porsi penjualan memiliki margin yang cukup untuk menutup biaya tetap harian.",
          ],
        },
      ],
      caseStudy: {
        title: "Warung Ayam Penyet Pak Agus yang Selalu Antre",
        businessType: "Warung Makan Harian",
        scenario:
          "Warung Pak Agus selalu ramai dan mampu menjual rata-rata 90 porsi ayam penyet per hari seharga Rp 15.000/porsi.",
        calculation:
          "Omzet harian Pak Agus mencapai Rp 1.350.000/hari (sekitar Rp 40.500.000 sebulan). Namun setelah diaudit ulang, HPP riil (ayam, beras, bumbu, sambal, lalapan, minyak, kotak makan, gas) ternyata Rp 12.200/porsi atau Rp 1.098.000/hari, sehingga laba kotornya hanya Rp 252.000/hari. Sementara biaya tetap harian: sewa kios Rp 100.000 + gaji 2 pegawai Rp 140.000 + listrik/air/kebersihan Rp 25.000 = Rp 265.000/hari. Warung Pak Agus ternyata rugi Rp 13.000/hari!",
        takeaway:
          "Dengan menakar porsi sambal/minyak, menaikkan harga menjadi Rp 16.500 (atau paket dengan es teh Rp 19.000), dan menertibkan nota harian, warung kembali membukukan laba bersih sehat.",
      },
    },

    // 9. Memisahkan Uang Pribadi dan Uang Usaha
    {
      lessonId: "kembang-pisah-uang-usaha",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-fondasi-umkm",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "umkm-pillars",
      illustrationTitle: "Tiga Aturan Memisahkan Uang Pribadi & Usaha",
      illustrationCaption:
        "Rekening terpisah, gaji pemilik yang tetap, dan pencatatan Buku Kas harian menjaga modal usaha tidak bocor ke rumah tangga.",
      toolHref: "/buku-kas",
      toolLabel: "Buka Buku Kas CuanKit",
      sections: [
        {
          heading: "Pentingnya Pemisahan Keuangan Usaha dan Pribadi",
          body: "Pemisahan keuangan adalah langkah pertama yang membedakan usaha amatir dari UMKM yang siap berkembang. Saat uang usaha dan uang pribadi berada di tempat terpisah, Anda bisa langsung melihat apakah usaha benar-benar bertumbuh atau justru pelan-pelan memakan tabungan sendiri.",
          bullets: [
            "Modal kulakan dan pembayaran pemasok selalu siap tanpa terganggu kebutuhan mendadak rumah tangga.",
            "Anda memiliki catatan keluar-masuk bersih sehingga mudah mengetahui posisi untung rugi bulanan.",
            "Rekam jejak keuangan yang rapi menjadi syarat penting jika kelak membutuhkan pembiayaan tambahan atau bermitra.",
          ],
        },
        {
          heading: "Risiko Mencampur Uang Pribadi dan Uang Usaha",
          body: "Mencampur uang kas toko dengan dompet pribadi sering terasa praktis pada minggu pertama, namun menimbulkan dampak jangka panjang yang berat.",
          bullets: [
            "Modal tergerus tanpa sadar: mengambil uang kasir Rp 50.000–Rp 100.000 tiap hari untuk makan atau bensin pribadi bisa melampaui laba bersih toko.",
            "Buta kondisi usaha: sulit membedakan apakah kas menipis karena toko merugi atau karena terlalu banyak diambil pemilik.",
            "Ketergantungan utang konsumtif untuk menambal belanja stok barang yang sebenarnya laku keras.",
          ],
        },
        {
          heading: "Contoh Pencatatan Sederhana & Langkah Praktis",
          body: "Pemisahan uang tidak harus rumit. Terapkan tiga kebiasaan mudah berikut mulai minggu ini, lalu pantau secara teratur lewat Buku Kas CuanKit.",
          bullets: [
            "Siapkan 1 rekening bank atau dompet digital khusus usaha yang berbeda dari rekening pribadi.",
            "Tetapkan gaji pemilik dalam nominal tetap (misalnya Rp 2.500.000/bulan atau Rp 600.000/minggu) sesuai kemampuan laba usaha.",
            "Jika terpaksa memakai uang usaha di luar jadwal gaji atau menyuntikkan modal pribadi, wajib dicatat sebagai 'Prive Pemilik' atau 'Suntikan Modal' di Buku Kas.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Memperlakukan usaha sebagai entitas terpisah bahkan untuk toko rumahan kecil melindungi kesejahteraan keluarga Anda dan masa depan usaha sekaligus.",
          bullets: [
            "Pemilik usaha tetap berhak digaji, tetapi harus dalam jumlah terukur yang sesuai kemampuan laba bersih.",
            "Catat seluruh transaksi masuk dan keluar usaha secara rutin di Buku Kas terpisah.",
          ],
        },
      ],
      caseStudy: {
        title: "Penertiban Kas Toko Kelontong Ibu Ratna",
        businessType: "Toko Kelontong Lingkungan",
        scenario:
          "Toko Ibu Ratna beromzet rata-rata Rp 1.800.000/hari, tetapi barang di rak makin sedikit dan ia sering kekurangan dana saat sales distributor datang.",
        calculation:
          "Setelah mulai dicatat selama 30 hari, ternyata laba bersih toko sebenarnya Rp 2.900.000/bulan. Namun selama ini uang dapur, jajan anak, dan pulsa keluarga diambil bebas dari laci kasir rata-rata Rp 120.000/hari (= Rp 3.600.000/bulan), sehingga setiap bulan modal barang toko tergerus Rp 700.000. Kini Ibu Ratna menetapkan gaji pribadi Rp 2.500.000/bulan di rekening terpisah.",
        takeaway:
          "Setelah uang dipisahkan, dana belanja distributor kembali aman dan tersisa Rp 400.000/bulan sebagai laba ditahan untuk menambah variasi barang laris.",
      },
    },

    // 10. Mengenali Biaya dan Menghitung Keuntungan Usaha
    {
      lessonId: "kembang-biaya-dan-keuntungan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-fondasi-umkm",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "margin-tuning",
      illustrationTitle: "Alur Menghitung Omzet, Laba Kotor, dan Laba Bersih",
      illustrationCaption:
        "Pisahkan biaya variabel per produk dari biaya tetap bulanan untuk membaca keuntungan riil usaha Anda.",
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Evaluasi Biaya di Kalkulator HPP",
      sections: [
        {
          heading: "Mengenal Biaya Tetap dan Biaya Variabel dalam UMKM",
          body: "Setiap rupiah yang keluar dari kas usaha memiliki sifat berbeda. Memisahkan biaya tetap dan biaya variabel membuat Anda tahu di mana penghematan paling efektif bisa dilakukan saat kondisi pasar sedang pelan.",
          bullets: [
            "Biaya variabel: pengeluaran yang naik-turun langsung mengikuti jumlah barang yang laku atau diproduksi (bahan baku, kemasan, ongkos kirim per paket, komisi penjualan).",
            "Biaya tetap: pengeluaran rutin yang wajib dibayar tiap bulan berapapun jumlah penjualannya (sewa kios, gaji karyawan tetap, internet toko, cicilan alat).",
          ],
        },
        {
          heading: "Membedakan Omzet, Laba Kotor, dan Laba Bersih",
          body: "Gunakan urutan perhitungan bertahap ini setiap akhir bulan agar tidak keliru menilai hasil kerja usaha Anda:",
          bullets: [
            "1. Omzet (Pendapatan Kotor) = Harga Jual × Jumlah Unit Terjual.",
            "2. Laba Kotor = Omzet − Total HPP / Biaya Variabel Produk.",
            "3. Laba Bersih = Laba Kotor − Total Biaya Tetap & Biaya Operasional Bulanan (sewa, gaji, listrik, pemasaran).",
          ],
        },
        {
          heading: "Contoh Perhitungan Keuntungan Usaha Sederhana",
          body: "Perhatikan bagaimana angka berubah dari omzet hingga laba bersih. Jangan mengambil keputusan membeli alat mahal hanya karena melihat laba kotor terlihat besar sebelum biaya tetap bulanan dikurangkan.",
          bullets: [
            "Laba kotor menunjukkan seberapa sehat efisiensi produk dan harga jual Anda.",
            "Laba bersih menunjukkan berapa uang riil yang tersisa sebagai pertumbuhan atau penghasilan bersih usaha.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Menghitung keuntungan secara berkala setiap bulan melatih kepekaan pemilik UMKM terhadap pos biaya mana yang membengkak dan produk mana yang paling menguntungkan.",
          bullets: [
            "Evaluasi 3 bahan baku terbesar secara rutin di Kalkulator HPP saat harga pasar berfluktuasi.",
            "Pastikan margin kotor cukup besar untuk menanggung seluruh biaya tetap bulanan dan menyisakan laba bersih.",
          ],
        },
      ],
      caseStudy: {
        title: "Laporan Keuntungan Bulanan Kedai Minuman Segar",
        businessType: "Gerai Minuman Ritel",
        scenario:
          "Pada bulan lalu, Kedai Segar menjual 1.500 cup minuman dengan harga jual seragam Rp 10.000 per cup.",
        calculation:
          "1) Omzet = 1.500 × Rp 10.000 = Rp 15.000.000. 2) HPP / Biaya Variabel (bahan minuman, cup, tutup, sedotan, es) = Rp 4.800/cup × 1.500 = Rp 7.200.000. Maka Laba Kotor = Rp 15.000.000 − Rp 7.200.000 = Rp 7.800.000 (margin kotor 52%). 3) Biaya Tetap & Operasional: sewa lapak Rp 1.500.000 + gaji 1 pegawai Rp 2.200.000 + listrik, air & promosi Rp 600.000 = Rp 4.300.000. Maka Laba Bersih = Rp 7.800.000 − Rp 4.300.000 = Rp 3.500.000 (margin bersih 23,3%).",
        takeaway:
          "Dari omzet Rp 15 juta, laba bersih riil kedai adalah Rp 3,5 juta. Angka ini menjadi patokan aman untuk menentukan gaji pemilik dan dana cadangan kedai.",
      },
    },

    // 11. Mengelola Arus Kas dan Utang-Piutang (PRO)
    {
      lessonId: "kembang-arus-kas-utang-piutang",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "cashflow-loop",
      illustrationTitle: "Siklus Arus Kas, Piutang Pelanggan & Utang Pemasok",
      illustrationCaption:
        "Usahakan uang dari pelanggan cair lebih cepat daripada jatuh tempo tagihan Anda ke pemasok agar kas selalu bernapas.",
      toolHref: "/buku-kas",
      toolLabel: "Buka Buku Kas CuanKit",
      sections: [
        {
          heading: "Memahami Arus Kas Masuk dan Keluar",
          body: "Arus kas (cashflow) berbeda dengan catatan laba di kertas. Penjualan secara kredit atau tempo sudah menambah omzet hari ini, tetapi belum menghasilkan uang tunai di rekening untuk membayar listrik atau membeli stok besok pagi.",
          bullets: [
            "Arus kas masuk riil mencakup penjualan tunai, transfer/QRIS yang sudah masuk, uang muka (DP), dan pelunasan piutang.",
            "Arus kas keluar mencakup pembelian bahan/stok tunai, pembayaran gaji, sewa, serta cicilan utang ke pemasok.",
            "Banyak UMKM tutup bukan karena tidak laku, melainkan kehabisan uang tunai sementara uangnya masih tertahan di piutang pelanggan.",
          ],
        },
        {
          heading: "Mengelola Piutang Pelanggan Secara Tegas namun Sopan",
          body: "Memberi fasilitas bayar tempo kepada pelanggan grosir atau acara kantor bisa membantu penjualan, asalkan aturannya jelas sejak nota dibuat.",
          bullets: [
            "Terapkan uang muka (DP) minimal 30%–50% untuk pesanan besar atau pelanggan baru.",
            "Cantumkan tanggal jatuh tempo secara tertulis pada nota dan catat di modul Utang-Piutang CuanKit.",
            "Lakukan pengingat tagihan secara ramah 1–2 hari sebelum jatuh tempo agar pelunasan tidak terlewat.",
          ],
        },
        {
          heading: "Mengendalikan Utang Usaha & Contoh Pencatatan Arus Kas",
          body: "Utang ke pemasok atau pinjaman modal usaha wajib disesuaikan dengan jadwal masuk uang dari penjualan. Jangan mengambil tempo bayar ke pemasok 7 hari apabila pelanggan Anda baru membayar 14 hari kemudian—selisih 7 hari tersebut akan menciptakan lubang kas mingguan.",
          bullets: [
            "Catat setiap pemasukan dan pengeluaran berdasarkan tanggal uang benar-benar berpindah di Buku Kas.",
            "Prioritaskan melunasi utang jatuh tempo terdekat agar reputasi toko di mata pemasok tetap baik.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Dalam pengelolaan UMKM sehari-hari, uang tunai yang siap diputar jauh lebih menentukan kelancaran operasional dibanding angka omzet semata.",
          bullets: [
            "Selalu jaga agar rata-rata waktu tagih piutang lebih singkat daripada waktu jatuh tempo bayar utang pemasok.",
            "Manfaatkan Buku Kas dan fitur Utang-Piutang CuanKit untuk memantau saldo kas serta sisa cicilan pelanggan.",
          ],
        },
      ],
      caseStudy: {
        title: "Pengaturan Tempo Agen Frozen Food Mas Fajar",
        businessType: "Perdagangan & Pemasok Makanan",
        scenario:
          "Dalam satu minggu, Mas Fajar menjual paket frozen food senilai Rp 12.000.000, namun Rp 7.000.000 dibeli secara tempo 14 hari oleh beberapa warung, sedangkan ia harus membayar kulakan & operasional tunai Rp 7.500.000 minggu ini.",
        calculation:
          "Arus kas masuk minggu ini baru Rp 5.000.000 (penjualan tunai) dikurangi kas keluar Rp 7.500.000 = defisit kas Rp 2.500.000 meskipun laporan penjualan terlihat ramai. Mas Fajar lalu mengubah aturan: wajib DP 50% untuk order tempo dan batas pelunasan maksimal 7 hari. Kini kas masuk awal langsung bertambah Rp 3.500.000 (DP dari Rp 7 juta) menjadi Rp 8.500.000 -> arus kas minggu ini berbalik surplus Rp 1.000.000.",
        takeaway:
          "Mengubah kebijakan DP 50% dan disiplin mencatat tanggal jatuh tempo menyelamatkan kelancaran stok tanpa perlu meminjam uang berbunga.",
      },
    },

    // 12. Mengelola Persediaan dan Stok Barang (PRO)
    {
      lessonId: "kembang-pengelolaan-stok",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "stock-alert",
      illustrationTitle: "Kendali Stok Minimum & Prinsip FIFO",
      illustrationCaption:
        "Mencatat stok mencegah kerugian akibat kehabisan produk unggulan maupun uang mengendap pada barang lambat laku.",
      toolHref: "/stok",
      toolLabel: "Buka Manajemen Stok CuanKit",
      sections: [
        {
          heading: "Mengapa Stok Barang Wajib Dicatat Rutin?",
          body: "Stok barang adalah uang kas yang berwujud barang. Jika persediaan di rak atau kulkas tidak pernah dicatat, pemilik tidak akan sadar ketika terjadi penyusutan, salah hitung beli ulang, bahan kedaluwarsa, atau kebocoran stok.",
          bullets: [
            "Setiap barang masuk dari pembelian dan barang keluar dari penjualan atau pemakaian dapur wajib diperbarui di Manajemen Stok.",
            "Lakukan pengecekan fisik singkat (stok opname) minimal seminggu sekali untuk 10–20 barang terpenting.",
          ],
        },
        {
          heading: "Menghindari Stok Habis dan Stok Menumpuk",
          body: "Dua masalah klasik persediaan sama-sama merugikan usaha: kehabisan stok membuat pembeli kecewa lalu pindah ke pesaing, sedangkan kelebihan stok membekukan uang kas dan meningkatkan risiko rusak.",
          bullets: [
            "Terapkan FIFO (First In, First Out): barang atau bahan yang datang lebih awal diletakkan di depan untuk dijual atau dipakai lebih dulu.",
            "Gunakan pola 80/20: fokuskan dana belanja terbesar pada 20% jenis produk unggulan yang menyumbang 80% pemasukan harian, bukan membeli rata untuk barang jarang laku.",
            "Untuk barang yang mulai mengendap lama, cairkan lewat paket bundling atau promo khusus daripada dibiarkan menumpuk di gudang.",
          ],
        },
        {
          heading: "Cara Sederhana Menghitung Batas Stok Minimum",
          body: "Agar tidak terlambat memesan ulang kepada pemasok, tetapkan angka Stok Minimum untuk setiap barang utama dengan rumus praktis berikut:",
          bullets: [
            "Stok Minimum = (Rata-rata pemakaian per hari × Lama kirim pemasok) + Stok pengaman.",
            "Contoh: penjualan rata-rata tepung 15 kg/hari, waktu antar pemasok 3 hari, dan Anda ingin cadangan aman 20 kg. Maka Stok Minimum = (15 × 3) + 20 = 65 kg.",
            "Begitu catatan di Manajemen Stok menyentuh angka 65 kg, segera lakukan pemesanan ulang.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Pengelolaan stok yang tertib menjaga penjualan berjalan mulus tanpa harus menumpuk barang berlebihan di rak.",
          bullets: [
            "Catat mutasi masuk, keluar, dan koreksi stok secara disiplin di Manajemen Stok CuanKit.",
            "Pasang batas stok minimum pada produk terlaris agar tidak pernah menolak pesanan mendadak.",
          ],
        },
      ],
      caseStudy: {
        title: "Penataan Ulang Stok Toko Bahan Kue Cik Mei",
        businessType: "Toko Bahan & Kemasan",
        scenario:
          "Toko Cik Mei sering kehabisan tepung terigu kemasan 1 kg di akhir pekan, sementara modal senilai Rp 3.200.000 justru menumpuk pada pewarna kue dan cetakan yang jarang terjual.",
        calculation:
          "Cik Mei menghitung rata-rata penjualan tepung: 15 bungkus/hari, dengan waktu tunggu pengiriman distributor 3 hari dan stok pengaman 20 bungkus. Batas Stok Minimum diatur di Manajemen Stok = (15 × 3) + 20 = 65 bungkus. Sementara stok barang lambat laku ditahan agar tidak dibeli ulang sampai terjual habis.",
        takeaway:
          "Kas sebesar Rp 2.000.000 yang tadinya beku di barang lambat laku berhasil dialihkan untuk menjaga ketersediaan tepung, mentega, dan dus kue paling laris.",
      },
    },

    // 13. Strategi Meningkatkan Penjualan dan Mendapatkan Pelanggan (PRO)
    {
      lessonId: "kembang-strategi-penjualan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "sales-funnel",
      illustrationTitle: "Tiga Tuas Kenaikan Penjualan UMKM",
      illustrationCaption:
        "Menggabungkan etalase Katalog Digital yang jelas, penawaran paket bernilai lebih, dan tindak lanjut pelanggan lama menaikkan omzet secara hemat.",
      toolHref: "/katalog",
      toolLabel: "Buka Katalog Digital CuanKit",
      sections: [
        {
          heading: "Memahami Perilaku Pelanggan Sebelum Berpromosi",
          body: "Banyak UMKM mengeluh promosi tidak membuahkan hasil padahal masalah utamanya adalah calon pembeli kesulitan melihat daftar produk, harga tidak ditulis jelas, atau harus menunggu balasan chat terlalu lama. Kemudahan berbelanja sering kali lebih menentukan daripada diskon besar.",
          bullets: [
            "Pembeli menyukai informasi lengkap dan transparan: foto jelas, nama produk, satuan, harga pasti, dan tombol pesan cepat.",
            "Membalas pertanyaan dengan 1 tautan Katalog Digital CuanKit langsung memangkas keraguan pembeli.",
          ],
        },
        {
          heading: "Promosi yang Efektif dan Terukur Tanpa Perang Harga",
          body: "Obral harga murah terus-menerus merusak persepsi mutu dan menggerus laba. Terapkan promosi terukur yang justru meningkatkan total nilai belanja per transaksi:",
          bullets: [
            "Bundling (paket hemat): menggabungkan produk utama dengan produk pendamping bermargin baik agar nilai struk belanja naik.",
            "Promo jam sepi atau minimal belanja: misalnya gratis minuman ukuran kecil untuk transaksi di atas Rp 50.000 pada pukul 14.00–16.00.",
            "Ukur setiap promo: hitung apakah tambahan jumlah pembeli benar-benar menaikkan total laba bersih setelah potongan biaya promo.",
          ],
        },
        {
          heading: "Menjaga Pelanggan Agar Melakukan Pembelian Ulang",
          body: "Biaya mempertahankan pelanggan lama jauh lebih hemat daripada terus mencari orang yang belum pernah mengenal toko Anda. Bangun pengalaman transaksi yang rapi dari awal hingga barang diterima.",
          bullets: [
            "Sertakan nota pembelian rapi dan ucapan terima kasih beserta tautan/QR Katalog Digital pada paket.",
            "Catat pelanggan tetap untuk diberi informasi ramah saat stok produk favoritnya baru matang atau ada varian baru.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Kenaikan penjualan berkelanjutan datang dari kombinasi akses pemesanan yang mudah lewat katalog digital, penawaran paket cerdas, dan pelayanan konsisten yang membuat pelanggan nyaman kembali.",
          bullets: [
            "Rapikan foto, deskripsi, dan status stok produk Anda di Katalog Digital CuanKit.",
            "Fokus pada peningkatan nilai order per transaksi dan repeat order pelanggan yang sudah puas.",
          ],
        },
      ],
      caseStudy: {
        title: "Katalog Digital & Paket Bundling Dapur Salsa",
        businessType: "Kuliner Kemasan & Katering",
        scenario:
          "Sebelumnya admin Dapur Salsa kewalahan mengirim 15 foto menu satu per satu via chat sehingga banyak calon pembeli batal pesan. Rata-rata order hanya Rp 28.000 dengan 120 transaksi/bulan (omzet Rp 3.360.000).",
        calculation:
          "Dapur Salsa merapikan semua menu di Katalog Digital CuanKit dengan tombol order WhatsApp, menghadirkan paket '2 Botol Sambal + 1 Lauk Kering' Rp 68.000, dan mengirim pesan sapaan berkala setiap akhir pekan ke pelanggan lama. Hasilnya rata-rata belanja naik menjadi Rp 38.000 dan jumlah transaksi tumbuh ke 140/bulan: Rp 38.000 × 140 = Rp 5.320.000 (naik Rp 1.960.000 per bulan tanpa anggaran iklan besar).",
        takeaway:
          "Mempermudah proses lihat-pilih-pesan lewat katalog digital plus penawaran bundling menaikkan omzet sekaligus menghemat waktu pelayanan.",
      },
    },

    // 14. Mengembangkan Usaha Secara Bertahap (PRO)
    {
      lessonId: "kembang-pengembangan-usaha",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      tier: "pro",
      isPublished: true,
      illustrationKey: "scale-roadmap",
      illustrationTitle: "Syarat Kesiapan Sebelum Ekspansi Skala Usaha",
      illustrationCaption:
        "Pembesaran skala usaha bertumpu pada konsistensi laba bersih, kapasitas penuh, SOP sederhana, dan penyangga dana cadangan.",
      toolHref: "/laporan",
      toolLabel: "Cek Laporan Keuangan CuanKit",
      sections: [
        {
          heading: "Kapan Usaha Perlu dan Siap Dikembangkan?",
          body: "Membuka cabang baru, menyewa tempat lebih besar, atau menambah karyawan terlalu cepat saat fondasi usaha belum stabil sering membuat keuntungan justru berubah menjadi rugi. Pastikan usaha sudah memenuhi tiga tanda kesiapan nyata ini:",
          bullets: [
            "Laba bersih dan arus kas positif tercatat konsisten minimal 3 hingga 6 bulan berturut-turut di Laporan Keuangan.",
            "Permintaan pasar nyata sudah melebihi 80% kapasitas kerja saat ini sehingga Anda kerap terpaksa menolak pesanan.",
            "Standar resep, daftar HPP, catatan stok, dan alur kerja harian sudah bisa ditulis ulang agar mudah dijalankan karyawan.",
          ],
        },
        {
          heading: "Mengukur Kemampuan Usaha Sebelum Ekspansi",
          body: "Setiap ekspansi selalu menambah biaya tetap bulanan (sewa tempat baru, gaji pegawai baru, listrik tambahan). Sebelum menandatangani kontrak sewa atau membeli mesin besar, uji kemampuan usaha dengan dua hitungan sederhana:",
          bullets: [
            "Hitung BEP cabang atau alat baru: berapa penjualan harian tambahan yang wajib dicapai hanya untuk menutup biaya tetap baru tersebut?",
            "Siapkan dana cadangan operasional minimal untuk 3 bulan pertama ekspansi agar usaha utama tidak ikut terseret bila cabang baru butuh waktu adaptasi.",
          ],
        },
        {
          heading: "Mengelola Risiko Pertumbuhan Secara Bertahap",
          body: "Mengembangkan usaha tidak harus langsung melompat besar dengan utang tinggi. Gunakan tangga ekspansi bertahap agar risiko tetap terkendali:",
          bullets: [
            "Tahap 1: tambah jam buka, perkuat pesan-antar, atau tambah titik titip jual tanpa sewa kios baru.",
            "Tahap 2: tambah alat produksi untuk mempercepat proses dapur yang paling lambat.",
            "Tahap 3: buka satu titik jual tambahan dulu menggunakan sebagian laba ditahan, evaluasi 3–6 bulan hingga stabil sebelum menambah lagi.",
          ],
        },
        {
          heading: "Kesimpulan & Poin Penting",
          body: "Usaha yang tumbuh bertahap berdasarkan data keuangan riil jauh lebih tahan banting dibanding usaha yang membesar secara terburu-buru.",
          bullets: [
            "Selalu baca Laporan Keuangan CuanKit untuk menguji arus kas dan margin sebelum menambah beban biaya tetap.",
            "Lindungi usaha inti: pastikan dana ekspansi tidak mengganggu modal kerja operasional utama.",
          ],
        },
      ],
      caseStudy: {
        title: "Ekspansi Bertahap Gerai Terang Bulan Bang Rizal",
        businessType: "Kuliner Sore & Malam",
        scenario:
          "Bang Rizal berniat menyewa ruko besar Rp 24.000.000/tahun plus merekrut 2 pegawai (gaji Rp 4.000.000/bulan) untuk cabang kedua dengan mengandalkan pinjaman penuh.",
        calculation:
          "Setelah meninjau Laporan Keuangan, skema ruko tersebut menambah biaya tetap Rp 6.000.000/bulan (sewa Rp 2 juta + gaji Rp 4 juta). Dengan laba kotor Rp 10.000/loyang, cabang baru harus laku minimal 600 loyang/bulan (20 loyang/hari) hanya untuk impas. Bang Rizal memilih ekspansi bertahap: menyewa teras minimarket Rp 1.200.000/bulan dengan 1 pegawai Rp 2.000.000/bulan (biaya tetap Rp 3.200.000/bulan -> BEP turun menjadi 320 loyang/bulan atau ~11 loyang/hari), memakai dana cadangan operasi 3 bulan sebesar Rp 9.600.000 dari laba ditahan.",
        takeaway:
          "Ekspansi terukur menurunkan tekanan target harian hampir separuhnya dan membuat usaha utama tetap aman.",
      },
    },
  ],

  // ===========================================================================
  // KUIS PILIHAN GANDA: 14 MATERI × 5 SOAL = 70 SOAL LENGKAP (Lulus >= 70)
  // ===========================================================================
  quizzes: [
    // Quiz 1: Memahami Dasar-Dasar Kewirausahaan
    {
      lessonId: "mulai-mengenal-dunia-usaha",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Manakah pernyataan yang paling tepat menggambarkan ciri utama seorang wirausaha?",
          options: [
            "Menghadirkan produk atau jasa untuk menjawab kebutuhan nyata sambil mengelola modal dan risiko secara terukur",
            "Selalu menunggu punya modal miliaran dan kantor besar sebelum mencoba berjualan",
            "Menghindari pencatatan uang agar fokus berjualan saja",
            "Memastikan setiap usaha baru pasti langsung untung di hari pertama",
          ],
          correctIndex: 0,
          explanation:
            "Wirausaha memulai dari menjawab kebutuhan nyata secara bertahap serta mengelola modal, proses, dan risiko dengan catatan terukur.",
        },
        {
          question:
            "Perbedaan mendasar antara bekerja sebagai karyawan dengan berdagang atau membangun usaha adalah?",
          options: [
            "Karyawan menerima gaji tetap tanpa menanggung risiko modal stok tidak laku, sedangkan pelaku usaha mengelola modal dan risikonya sendiri",
            "Karyawan wajib membeli stok barang jualan setiap minggu",
            "Pelaku usaha tidak perlu melayani pelanggan dengan baik",
            "Berdagang selalu lebih buruk daripada bekerja sebagai karyawan",
          ],
          correctIndex: 0,
          explanation:
            "Pekerja menerima upah tetap atas waktu dan keahlian, sedangkan pelaku usaha menanggung pengelolaan modal, stok, sekaligus peluang hasil usaha.",
        },
        {
          question:
            "Apa yang membedakan sekadar berdagang harian dengan membangun usaha jangka panjang?",
          options: [
            "Membangun usaha menata merek, standar produk, pembukuan, dan sistem kerja agar berkelanjutan",
            "Membangun usaha berarti melarang pembeli membayar tunai",
            "Berdagang tidak boleh mengambil keuntungan sama sekali",
            "Membangun usaha harus langsung merekrut 50 karyawan",
          ],
          correctIndex: 0,
          explanation:
            "Membangun usaha berfokus pada sistem, kualitas konsisten, hubungan pelanggan, dan pencatatan keuangan rapi agar terus bertumbuh.",
        },
        {
          question:
            "Mas Dika meraih uang masuk Rp 360.000 dari jualan sore dengan total biaya bahan, kemasan, dan sewa harian Rp 230.000. Berapa laba bersihnya?",
          options: ["Rp 360.000", "Rp 230.000", "Rp 130.000", "Rp 590.000"],
          correctIndex: 2,
          explanation:
            "Laba bersih = Omzet (Rp 360.000) dikurangi seluruh biaya bahan dan operasional harian (Rp 230.000) = Rp 130.000.",
        },
        {
          question:
            "Dari uang Rp 360.000 di laci kasir sore itu, mengapa Mas Dika wajib menyisihkan Rp 230.000 terlebih dahulu?",
          options: [
            "Karena Rp 230.000 adalah dana pengganti modal bahan dan biaya harian untuk berjualan esok hari",
            "Agar uang di laci kasir tidak pernah dipakai belanja bahan lagi",
            "Karena Rp 230.000 adalah seluruh keuntungan pribadi pemilik",
            "Supaya harga jual gorengan otomatis naik esok pagi",
          ],
          correctIndex: 0,
          explanation:
            "Menyisihkan bagian pengganti modal dan biaya menjaga putaran kas harian agar usaha tidak kehabisan dana belanja keesokan harinya.",
        },
      ],
    },

    // Quiz 2: Menemukan Ide Usaha dari Masalah Sekitar
    {
      lessonId: "mulai-menemukan-ide-usaha",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Cara paling realistis bagi pemula untuk menemukan ide usaha yang cepat dibutuhkan pembeli adalah?",
          options: [
            "Mengamati masalah berulang dan kerepotan harian orang-orang di lingkungan sekitar",
            "Menunggu produk impor unik tanpa mengecek apakah tetangga membutuhkannya",
            "Menyewa ruko termahal terlebih dahulu baru memikirkan barang apa yang dijual",
            "Membeli mesin produksi besar sebelum menguji permintaan",
          ],
          correctIndex: 0,
          explanation:
            "Masalah yang sering dialami masyarakat sekitar (misal sarapan praktis atau jasa antar cepat) berpeluang menghasilkan pembelian berulang.",
        },
        {
          question:
            "Mengapa kebutuhan yang berulang (harian atau mingguan) lebih aman dijadikan usaha rintisan dibanding kebutuhan musiman sekali setahun?",
          options: [
            "Karena peluang mendapat pembeli yang memesan ulang lebih sering dan perputaran kas lebih cepat",
            "Karena kebutuhan harian tidak membutuhkan perhitungan HPP",
            "Karena kebutuhan musiman dilarang dijual oleh UMKM",
            "Karena produk kebutuhan harian pasti tidak memiliki pesaing",
          ],
          correctIndex: 0,
          explanation:
            "Kebutuhan berulang memicu pembelian ulang rutin sehingga arus kas usaha lebih stabil bagi perintis.",
        },
        {
          question:
            "Jika Anda ingin memulai usaha kuliner dari rumah sambil tetap bekerja atau mengurus keluarga, langkah uji coba teraman adalah?",
          options: [
            "Membuka 20 menu sekaligus sejak hari pertama dengan stok bahan segar penuh",
            "Menggunakan sistem pre-order dengan 1–3 menu andalan terlebih dahulu",
            "Menyetok bahan untuk 30 hari penuh di kulkas baru",
            "Mengambil pinjaman besar untuk renovasi dapur",
          ],
          correctIndex: 1,
          explanation:
            "Pre-order dengan 1–3 produk fokus menekan risiko sisa bahan terbuang dan menyesuaikan keterbatasan waktu serta modal.",
        },
        {
          question:
            "Bu Wati membuat 25 porsi nasi uduk pre-order dengan modal bahan + kotak Rp 7.500/porsi dan harga jual Rp 12.000/porsi. Berapa total omzet dan laba kotornya?",
          options: [
            "Omzet Rp 187.500 dan laba kotor Rp 112.500",
            "Omzet Rp 300.000 dan laba kotor Rp 112.500",
            "Omzet Rp 300.000 dan laba kotor Rp 187.500",
            "Omzet Rp 250.000 dan laba kotor Rp 100.000",
          ],
          correctIndex: 1,
          explanation:
            "Omzet = 25 × Rp 12.000 = Rp 300.000. Total biaya bahan+kemasan = 25 × Rp 7.500 = Rp 187.500. Laba kotor = Rp 300.000 - Rp 187.500 = Rp 112.500.",
        },
        {
          question:
            "Pertanyaan saringan terpenting sebelum mengeksekusi sebuah ide yang muncul dari keluhan sekitar adalah?",
          options: [
            "Apakah keluhan ini rutin, sesuai kemampuan Anda, dan bisa diuji dalam skala kecil?",
            "Apakah warna kemasan sudah lebih mencolok daripada pabrik besar?",
            "Apakah pesaing sudah menutup tokonya semua?",
            "Apakah ide tersebut bisa dijalankan tanpa mencatat pemasukan?",
          ],
          correctIndex: 0,
          explanation:
            "Saringan frekuensi masalah, kesiapan eksekusi, dan uji skala kecil mencegah kerugian besar di awal usaha.",
        },
      ],
    },

    // Quiz 3: Mengenali Pelanggan dan Pasar
    {
      lessonId: "mulai-mengenali-pelanggan-pasar",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Mengapa jawaban 'target pelanggan saya adalah semua orang' justru menyulitkan usaha pemula?",
          options: [
            "Karena membuat penentuan harga, ukuran porsi, jam buka, dan pesan promosi menjadi kabur dan tidak fokus",
            "Karena hukum melarang toko melayani lebih dari satu kelompok pembeli",
            "Karena pembeli dewasa tidak boleh membeli minuman segar",
            "Karena semua orang pasti punya daya beli dan selera sama persis",
          ],
          correctIndex: 0,
          explanation:
            "Menentukan target pembeli spesifik memudahkan penyusunan harga, kemasan, lokasi, dan komunikasi agar langsung tepat sasaran.",
        },
        {
          question:
            "Tiga hal utama yang wajib dikenali dari calon pelanggan target adalah?",
          options: [
            "Kebutuhan utamanya, kebiasaan belanjanya, dan kisaran daya belinya",
            "Nama lengkap orang tuanya, warna kesukaan, dan merek ponselnya",
            "Jumlah tabungan pribadinya dan riwayat pendidikannya",
            "Lokasi rumah distributor bahan baku dan jenis kendaraannya",
          ],
          correctIndex: 0,
          explanation:
            "Memahami kebutuhan, kebiasaan belanja (jam & cara pesan), serta daya beli menentukan kecocokan produk dengan pasar.",
        },
        {
          question:
            "Jika target pembeli utama Anda adalah mahasiswa kos dengan jajan harian Rp 10.000–Rp 13.000, keputusan paling tepat saat merilis es kopi susu adalah?",
          options: [
            "Menghadirkan ukuran cup 12 oz seharga Rp 12.000 dengan metode bayar tunai & QRIS yang praktis",
            "Memaksakan kemasan botol kaca 500 ml seharga Rp 28.000 tanpa opsi lebih hemat",
            "Hanya menerima pesanan minimal 10 cup per transaksi",
            "Membuka lapak hanya pada pukul 05.00–06.30 WIB",
          ],
          correctIndex: 0,
          explanation:
            "Menyelaraskan ukuran porsi dan harga dengan daya beli harian target pasar mempercepat frekuensi pembelian.",
        },
        {
          question:
            "Rama menurunkan harga lewat ukuran cup lebih ringkas ke Rp 12.000 (HPP Rp 6.000) sehingga laku 45 cup/hari dibanding botol Rp 25.000 yang laku 6 botol/hari. Berapa omzet harian barunya?",
          options: ["Rp 150.000", "Rp 270.000", "Rp 540.000", "Rp 600.000"],
          correctIndex: 2,
          explanation:
            "Omzet baru = 45 cup × Rp 12.000 = Rp 540.000 per hari (dengan laba kotor Rp 270.000/hari).",
        },
        {
          question:
            "Langkah praktis terbaik sebelum mencetak ribuan kemasan atau menyewa kios untuk menguji kecocokan pasar adalah?",
          options: [
            "Mengamati dan menanyakan langsung masukan dari 10–15 calon pembeli di lingkungan target",
            "Mengunci pintu toko sampai desain logo selesai 6 bulan lagi",
            "Membeli stok bahan untuk 6 bulan pertama sekaligus",
            "Mengabaikan komentar pembeli awal selama modal masih ada",
          ],
          correctIndex: 0,
          explanation:
            "Menguji reaksi dan daya beli calon pembeli secara langsung meminimalkan risiko salah ukuran atau salah harga.",
        },
      ],
    },

    // Quiz 4: Menganalisis Peluang dan Risiko Usaha (PRO)
    {
      lessonId: "mulai-analisis-peluang-usaha",
      trackId: "mulai-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Sebelum menyewa tempat usaha, mengapa Anda perlu mengamati lokasi selama 2–3 hari di jam ramai dan jam sepi?",
          options: [
            "Untuk memperkirakan jumlah calon pembeli nyata yang lewat dan menilai jam produktif penjualan",
            "Hanya untuk mencari tahu siapa pemilik ruko tersebut",
            "Agar bisa meniru persis seluruh daftar harga pesaing tanpa menghitung HPP",
            "Supaya tidak perlu lagi menyiapkan dana cadangan usaha",
          ],
          correctIndex: 0,
          explanation:
            "Observasi langsung membuktikan apakah potensi keramaian lokasi cukup menopang target penjualan minimal usaha Anda.",
        },
        {
          question:
            "Dalam analisis SWOT sederhana, manakah yang termasuk faktor internal 'Kelemahan' (Weakness) usaha baru?",
          options: [
            "Keterbatasan dana cadangan dan belum memiliki tenaga bantu saat pesanan ramai",
            "Harga cabai di pasar induk naik saat musim hujan",
            "Banyak pekerja kantor di ruko sebelah mencari makan siang cepat",
            "Pesaing baru membuka gerai di jalan yang sama",
          ],
          correctIndex: 0,
          explanation:
            "Kelemahan adalah keterbatasan internal yang berasal dari kondisi usaha Anda sendiri, sedangkan faktor pasar adalah peluang/ancaman.",
        },
        {
          question:
            "Sebuah lapak rice bowl memiliki biaya tetap Rp 1.500.000/bulan. Harga jual Rp 18.000 dan biaya bahan + kemasan Rp 10.500. Berapa minimal porsi terjual per bulan agar biaya tetap tertutup?",
          options: [
            "100 porsi/bulan",
            "150 porsi/bulan",
            "200 porsi/bulan",
            "250 porsi/bulan",
          ],
          correctIndex: 2,
          explanation:
            "Margin kontribusi per porsi = Rp 18.000 - Rp 10.500 = Rp 7.500. BEP = Rp 1.500.000 ÷ Rp 7.500 = 200 porsi/bulan.",
        },
        {
          question:
            "Jika hasil hitung BEP menuntut minimal 50 porsi/hari namun lokasi incaran hanya dilalui 20 calon pembeli yang sesuai per hari, tindakan paling rasional adalah?",
          options: [
            "Menekan biaya tetap dengan memulai dari dapur rumah/online terlebih dahulu atau mencari lokasi lebih sesuai",
            "Tetap menyewa lokasi tersebut dan berharap pembeli datang sendiri tanpa survei",
            "Menghapus biaya sewa dari perhitungan pembukuan",
            "Menjual semua porsi di bawah biaya bahan baku",
          ],
          correctIndex: 0,
          explanation:
            "Menurunkan beban biaya tetap atau menyesuaikan lokasi sebelum kontrak sewa mencegah kerugian bulanan yang berat.",
        },
        {
          question:
            "Apa fungsi utama mempelajari keunggulan dan kekurangan pesaing di sekitar target pasar?",
          options: [
            "Menemukan celah nilai pembeda (misal porsi hemat, lebih cepat, atau varian unik) agar pembeli punya alasan memilih Anda",
            "Supaya bisa menjual produk dengan harga jauh di bawah biaya produksi",
            "Untuk menyalin merek dagang pesaing persis sama",
            "Agar usaha Anda tidak perlu memikirkan kualitas rasa",
          ],
          correctIndex: 0,
          explanation:
            "Memetakan pesaing membantu Anda menempatkan produk pada celah pasar yang paling dibutuhkan pelanggan.",
        },
      ],
    },

    // Quiz 5: Menghitung Modal Awal dan Biaya Operasional (PRO)
    {
      lessonId: "mulai-modal-dan-persiapan",
      trackId: "mulai-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Manakah kelompok pengeluaran yang tepat masuk kategori Modal Investasi Alat (bukan modal kerja habis pakai)?",
          options: [
            "Meja booth lipat, mesin cup sealer, blender, dan timbangan digital",
            "Bubuk minuman, susu cair, gula aren, dan sedotan plastik",
            "Gelas plastik sekali pakai dan stiker merek harian",
            "Tagihan kuota internet promosi minggu pertama",
          ],
          correctIndex: 0,
          explanation:
            "Modal investasi adalah peralatan kerja tahan lama yang digunakan berulang kali untuk memproduksi atau melayani penjualan.",
        },
        {
          question:
            "Apa risiko terbesar jika 100% tabungan modal awal dihabiskan untuk membeli peralatan dan dekorasi toko yang mewah?",
          options: [
            "Usaha kekurangan modal kerja untuk belanja bahan baku dan kehabisan napas saat penjualan awal masih pelan",
            "Harga jual produk otomatis meningkat dua kali lipat",
            "Pelanggan tidak mau menerima nota penjualan",
            "Biaya variabel bahan baku berubah menjadi nol",
          ],
          correctIndex: 0,
          explanation:
            "Tanpa sisa modal kerja dan dana cadangan, usaha tidak punya kas untuk memutar produksi di minggu-minggu awal.",
        },
        {
          question:
            "Contoh pasangan biaya yang benar untuk Biaya Tetap dan Biaya Variabel dalam usaha minuman adalah?",
          options: [
            "Biaya Tetap: sewa teras bulanan; Biaya Variabel: bubuk minuman dan cup per pesanan",
            "Biaya Tetap: bubuk minuman; Biaya Variabel: sewa teras bulanan",
            "Biaya Tetap: sedotan plastik; Biaya Variabel: gaji admin bulanan tetap",
            "Keduanya selalu tidak berubah meski jumlah penjualan nol atau ribuan",
          ],
          correctIndex: 0,
          explanation:
            "Biaya tetap berjalan rutin tiap bulan tanpa tergantung volume jual, sedangkan biaya variabel naik-turun mengikuti jumlah unit.",
        },
        {
          question:
            "Nadia menyiapkan modal investasi alat Rp 2.200.000, modal bahan awal Rp 900.000, dan dana cadangan kas Rp 1.000.000. Berapa total modal awal yang perlu disiapkan?",
          options: [
            "Rp 3.100.000",
            "Rp 3.200.000",
            "Rp 4.100.000",
            "Rp 2.200.000",
          ],
          correctIndex: 2,
          explanation:
            "Total modal awal = Modal Investasi (Rp 2.200.000) + Bahan Awal (Rp 900.000) + Cadangan Kas (Rp 1.000.000) = Rp 4.100.000.",
        },
        {
          question:
            "Mengapa menyisihkan sekitar 15%–25% sebagai dana cadangan operasional sangat dianjurkan saat baru merintis usaha?",
          options: [
            "Sebagai penyangga untuk membayar sewa dan belanja ulang bahan saat masa adaptasi awal belum ramai",
            "Untuk digunakan berbelanja kebutuhan pribadi pemilik di akhir pekan",
            "Agar pemilik boleh melupakan pencatatan biaya operasional",
            "Supaya modal kerja tidak perlu dipakai membeli bahan baku",
          ],
          correctIndex: 0,
          explanation:
            "Dana cadangan melindungi usaha dari macet operasional di minggu atau bulan pertama saat jumlah pelanggan masih bertumbuh.",
        },
      ],
    },

    // Quiz 6: Menghitung HPP Produk (PRO)
    {
      lessonId: "mulai-menghitung-hpp",
      trackId: "mulai-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Apa pengertian Harga Pokok Produksi / Penjualan (HPP) yang paling tepat bagi UMKM?",
          options: [
            "Total biaya nyata bahan baku, kemasan, tenaga produksi langsung, dan overhead untuk menghasilkan satu unit produk siap jual",
            "Hanya harga beli bahan baku utama di pasar sebelum ditambah kemasan dan gas",
            "Harga jual tertinggi yang disarankan oleh pesaing terdekat",
            "Total seluruh omzet penjualan toko dalam satu bulan",
          ],
          correctIndex: 0,
          explanation:
            "HPP mencakup seluruh komponen biaya langsung untuk membuat satu unit produk siap diserahkan ke pelanggan.",
        },
        {
          question:
            "Jika satu loyang brownies membutuhkan bahan Rp 58.000, kemasan Rp 14.000, serta gas dan tenaga produksi Rp 24.000 untuk menghasilkan 16 potong layak jual, berapa HPP per potong?",
          options: ["Rp 4.500", "Rp 5.000", "Rp 6.000", "Rp 7.500"],
          correctIndex: 2,
          explanation:
            "Total biaya batch = Rp 58.000 + Rp 14.000 + Rp 24.000 = Rp 96.000. Dibagi 16 potong = HPP Rp 6.000 per potong.",
        },
        {
          question:
            "Satu batch 20 botol kopi susu menghabiskan bahan Rp 104.000, botol & stiker Rp 36.000, dan es/listrik/tenaga racik Rp 20.000. Berapa HPP per botolnya?",
          options: ["Rp 6.000", "Rp 7.000", "Rp 8.000", "Rp 9.000"],
          correctIndex: 2,
          explanation:
            "Total biaya batch = Rp 104.000 + Rp 36.000 + Rp 20.000 = Rp 160.000. Dibagi 20 botol = HPP Rp 8.000 per botol.",
        },
        {
          question:
            "Mengapa ongkos tenaga kerja produksi dan porsi gas/listrik perlu ikut dihitung ke dalam HPP meski usaha dikerjakan sendiri di rumah?",
          options: [
            "Agar saat usaha berkembang dan mulai menggaji pegawai atau membayar listrik toko sendiri, struktur harga tidak langsung rugi",
            "Supaya harga jual terlihat mahal tanpa alasan jelas",
            "Karena listrik rumah tangga tidak pernah perlu dibayar",
            "Agar pembeli bersedia membayar tanpa diberi nota",
          ],
          correctIndex: 0,
          explanation:
            "Memasukkan nilai tenaga kerja dan overhead sejak awal menjaga struktur harga realistis dan berkelanjutan saat skala membesar.",
        },
        {
          question:
            "Jika satu kali masak menghasilkan 25 kue tetapi rata-rata 1 kue selalu rusak/terbuang saat dipanggang, pembagi unit terbaik untuk menghitung HPP adalah?",
          options: [
            "Dibagi 24 kue layak jual agar biaya susut tertutup wajar oleh unit yang terjual",
            "Dibagi 30 kue supaya angka HPP tampak lebih kecil",
            "Tidak perlu dibagi jumlah kue",
            "Dikalikan jumlah hari dalam sebulan",
          ],
          correctIndex: 0,
          explanation:
            "Membagi total biaya produksi dengan unit layak jual mencegah biaya produk rusak memakan laba bersih secara diam-diam.",
        },
      ],
    },

    // Quiz 7: Menentukan Harga Jual dan Menghitung Keuntungan (PRO)
    {
      lessonId: "mulai-menentukan-harga-jual",
      trackId: "mulai-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Jika HPP produk Rp 13.000 dan harga jualnya Rp 20.000, berapa nilai laba kotor dan persentase margin kotor terhadap harga jual?",
          options: [
            "Laba kotor Rp 7.000 dan margin kotor 35%",
            "Laba kotor Rp 7.000 dan margin kotor 53,8%",
            "Laba kotor Rp 13.000 dan margin kotor 65%",
            "Laba kotor Rp 5.000 dan margin kotor 25%",
          ],
          correctIndex: 0,
          explanation:
            "Laba kotor = Rp 20.000 - Rp 13.000 = Rp 7.000. Margin kotor terhadap harga jual = Rp 7.000 ÷ Rp 20.000 = 35%.",
        },
        {
          question:
            "Apa perbedaan antara markup dan margin yang wajib dipahami saat ingin memberi diskon kepada pembeli?",
          options: [
            "Markup dihitung dari HPP, sedangkan margin dan potongan diskon selalu dihitung dari Harga Jual",
            "Markup dihitung dari gaji karyawan, sedangkan margin dihitung dari sewa tempat",
            "Markup dan margin nilainya selalu sama persis untuk semua harga",
            "Diskon selalu dihitung dari biaya gas saja",
          ],
          correctIndex: 0,
          explanation:
            "Karena diskon memotong Harga Jual, memahami margin (persen laba dari Harga Jual) mencegah diskon melebihi laba yang tersisa.",
        },
        {
          question:
            "Nasi bento memiliki HPP Rp 13.000 dan biaya operasional Rp 2.000/boks (total biaya Rp 15.000). Jika dijual Rp 20.000/boks untuk 100 boks, berapa laba bersihnya?",
          options: [
            "Rp 700.000",
            "Rp 500.000",
            "Rp 2.000.000",
            "Rp 300.000",
          ],
          correctIndex: 1,
          explanation:
            "Laba bersih per boks = Rp 20.000 - Rp 13.000 (HPP) - Rp 2.000 (operasional) = Rp 5.000. Untuk 100 boks = Rp 500.000.",
        },
        {
          question:
            "Mengapa harga produk di aplikasi pesan-antar berpotongan komisi 20% perlu disesuaikan dibanding harga beli langsung di toko?",
          options: [
            "Agar potongan komisi platform tidak memangkas laba bersih per unit yang seharusnya menjadi hak usaha",
            "Supaya pembeli aplikasi tidak pernah melihat foto menu",
            "Karena HPP bahan baku otomatis naik di aplikasi",
            "Untuk menghindari pembuatan struk atau nota transaksi",
          ],
          correctIndex: 0,
          explanation:
            "Jika harga langsung Rp 20.000 (biaya penuh Rp 15.000) dipasang sama di aplikasi potongan 20%, penerimaan bersih turun ke Rp 16.000 dan laba menyusut drastis.",
        },
        {
          question:
            "Jika harga aplikasi dinaikkan menjadi Rp 25.000 dengan potongan komisi 20%, berapa uang bersih yang diterima sebelum dipotong biaya Rp 15.000?",
          options: ["Rp 18.000", "Rp 20.000", "Rp 22.000", "Rp 15.000"],
          correctIndex: 1,
          explanation:
            "Potongan 20% × Rp 25.000 = Rp 5.000. Maka uang yang diterima usaha = Rp 25.000 - Rp 5.000 = Rp 20.000 (laba bersih Rp 5.000 tetap utuh).",
        },
      ],
    },

    // Quiz 8: Mengapa Usaha Ramai Belum Tentu Untung? (GRATIS)
    {
      lessonId: "kembang-ramai-belum-untung",
      trackId: "kembangkan-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Mengapa sebuah warung atau toko yang antreannya panjang tetap berisiko merugi di akhir bulan?",
          options: [
            "Karena tingginya omzet tidak otomatis berarti harga jual cukup menutup HPP plus seluruh biaya operasional harian",
            "Karena semakin banyak pembeli, semakin kecil uang masuk ke kasir",
            "Karena pembeli yang antre tidak pernah membayar penuh",
            "Karena warung ramai pasti dilarang menggunakan Buku Kas",
          ],
          correctIndex: 0,
          explanation:
            "Ramai baru menghasilkan omzet; bila margin per porsi lebih kecil daripada beban biaya tetap harian, usaha tetap defisit.",
        },
        {
          question:
            "Warung Pak Agus menjual 90 porsi/hari @ Rp 15.000 dengan HPP riil Rp 12.200/porsi. Jika biaya sewa, pegawai, dan listrik harian Rp 265.000, bagaimana posisi keuangan hariannya?",
          options: [
            "Untung bersih Rp 252.000 per hari",
            "Minus (rugi) Rp 13.000 per hari karena laba kotor Rp 252.000 lebih kecil dari biaya harian Rp 265.000",
            "Untung bersih Rp 1.350.000 per hari",
            "Impas tepat Rp 0 tanpa untung dan tanpa rugi",
          ],
          correctIndex: 1,
          explanation:
            "Laba kotor = 90 × (Rp 15.000 - Rp 12.200) = Rp 252.000. Dikurangi biaya tetap harian Rp 265.000 = minus Rp 13.000/hari.",
        },
        {
          question:
            "Manakah kebiasaan yang paling sering menyebabkan kebocoran diam-diam pada usaha ramai?",
          options: [
            "Pengeluaran kecil seperti plastik, es, bensin, serta pengambilan kas harian tidak pernah dicatat dan takaran bahan tidak standar",
            "Mencetak nota pembayaran untuk setiap transaksi pelanggan",
            "Menimbang bahan baku per batch produksi",
            "Menghitung ulang HPP tiap 3 bulan sekali",
          ],
          correctIndex: 0,
          explanation:
            "Pengeluaran tunai kecil tanpa catatan dan pemakaian bahan tanpa takaran menggerus laba tanpa terlihat di keramaian harian.",
        },
        {
          question:
            "Manfaat utama membiasakan pembuatan nota pada setiap pesanan pelanggan adalah?",
          options: [
            "Mencegah salah hitung total, menjaga bukti pembayaran/DP, dan memudahkan rekap pemasukan harian",
            "Membuat harga produk tidak transparan bagi pembeli",
            "Menghapus kebutuhan menghitung HPP dan stok",
            "Menambah beban pajak pribadi tanpa alasan",
          ],
          correctIndex: 0,
          explanation:
            "Nota memberi catatan akurat atas barang terjual dan nominal pembayaran sehingga kebocoran kas lebih mudah dideteksi.",
        },
        {
          question:
            "Langkah perbaikan pertama apabila mengetahui usaha Anda ramai namun laba bersih ternyata negatif adalah?",
          options: [
            "Mengaudit ulang HPP tiap menu, menertibkan pencatatan nota/kas harian, lalu meninjau harga jual atau efisiensi porsi/biaya",
            "Menurunkan harga jual lebih murah lagi agar antrean makin panjang",
            "Mengabaikan perhitungan biaya sewa dari pembukuan",
            "Mengambil seluruh uang laci kasir untuk menutupi biaya",
          ],
          correctIndex: 0,
          explanation:
            "Memperbaiki struktur biaya, takaran bahan, dan harga berbasis HPP membuat keramaian benar-benar berubah menjadi laba.",
        },
      ],
    },

    // Quiz 9: Memisahkan Uang Pribadi dan Uang Usaha (GRATIS)
    {
      lessonId: "kembang-pisah-uang-usaha",
      trackId: "kembangkan-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Apa bahaya paling nyata jika pemilik UMKM terus mengambil uang belanja rumah tangga langsung dari laci kasir toko?",
          options: [
            "Modal kerja untuk kulakan stok barang perlahan terpakai tanpa sadar meski toko terlihat berjalan",
            "Pelanggan menjadi tidak mau berbelanja menggunakan uang tunai",
            "Rekening pribadi otomatis berubah menjadi rekening bisnis",
            "Omzet harian toko langsung naik secara otomatis",
          ],
          correctIndex: 0,
          explanation:
            "Mengambil uang laci sesuka hati membuat pengeluaran pribadi bisa melebihi laba bersih sehingga modal kerja toko ikut terkuras.",
        },
        {
          question:
            "Toko Ibu Ratna menghasilkan laba bersih Rp 2.900.000/bulan, namun ia mengambil Rp 120.000/hari (Rp 3.600.000/bulan) dari kasir untuk keperluan keluarga. Apa dampaknya?",
          options: [
            "Modal barang di rak toko berkurang Rp 700.000 setiap bulan",
            "Toko memiliki sisa tabungan Rp 700.000 setiap bulan",
            "Laba bersih toko otomatis naik menjadi Rp 3.600.000",
            "Tidak ada dampak selama masih ada pembeli",
          ],
          correctIndex: 0,
          explanation:
            "Pengambilan Rp 3.600.000 melebihi laba bersih Rp 2.900.000 sebesar Rp 700.000, yang langsung memotong dana kulakan barang.",
        },
        {
          question:
            "Cara paling sehat bagi pemilik UMKM untuk menikmati hasil usaha tanpa merusak modal putar adalah?",
          options: [
            "Memisahkan rekening/dompet usaha dan menetapkan gaji pemilik dalam nominal tetap sesuai kemampuan laba",
            "Tidak pernah mengambil gaji sepeser pun selama 5 tahun meski sangat untung",
            "Mengambil seluruh uang masuk hari Sabtu dan Minggu untuk belanja pribadi",
            "Menggunakan satu rekening pribadi untuk semua transaksi keluarga dan supplier",
          ],
          correctIndex: 0,
          explanation:
            "Rekening terpisah dan gaji pemilik yang tetap mendisiplinkan arus kas pribadi maupun perkembangan modal usaha.",
        },
        {
          question:
            "Jika dalam keadaan mendesak pemilik menyuntikkan uang tabungan pribadi atau mengambil dana usaha di luar gaji, bagaimana harus dicatat di Buku Kas?",
          options: [
            "Tetap dicatat jelas sebagai 'Suntikan Modal' atau 'Prive Pemilik' agar saldo kas selalu cocok",
            "Tidak perlu dicatat agar laporan terlihat rapi",
            "Dicatat sebagai penjualan produk ke pelanggan",
            "Dihapus pada akhir minggu",
          ],
          correctIndex: 0,
          explanation:
            "Mencatat prive atau suntikan modal menjaga akurasi saldo kas dan membedakan uang hasil jualan dengan uang pemilik.",
        },
        {
          question:
            "Manfaat jangka panjang memiliki rekening dan Buku Kas usaha yang terpisah dari uang rumah tangga adalah?",
          options: [
            "Kesehatan usaha mudah terbaca, pembayaran supplier lancar, dan rekam jejak keuangan siap bila ingin ekspansi atau bermitra",
            "Menghilangkan kewajiban mengelola persediaan barang",
            "Membuat harga jual semua produk sama rata",
            "Menghapus risiko kenaikan harga bahan di pasar",
          ],
          correctIndex: 0,
          explanation:
            "Pembukuan usaha yang bersih menjadi dasar pengambilan keputusan bisnis yang akurat dan terpercaya.",
        },
      ],
    },

    // Quiz 10: Mengenali Biaya dan Menghitung Keuntungan Usaha (GRATIS)
    {
      lessonId: "kembang-biaya-dan-keuntungan",
      trackId: "kembangkan-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Manakah perbedaan yang benar antara Biaya Tetap dan Biaya Variabel dalam operasional bulanan UMKM?",
          options: [
            "Biaya tetap nilainya rutin berapapun jumlah penjualan (sewa, gaji tetap), sedangkan biaya variabel berubah mengikuti jumlah produk terjual",
            "Biaya tetap hanya dibayar saat toko ramai, sedangkan biaya variabel dibayar saat toko tutup",
            "Biaya tetap selalu lebih kecil dari biaya kemasan satuan",
            "Biaya variabel hanya terdiri dari sewa ruko dan cicilan gerobak",
          ],
          correctIndex: 0,
          explanation:
            "Sewa kios dan gaji tetap terus berjalan tiap bulan, sedangkan bahan baku dan kemasan naik-turun sejalan dengan jumlah unit.",
        },
        {
          question:
            "Urutan rumus yang benar untuk menghitung Laba Bersih bulanan usaha adalah?",
          options: [
            "Omzet − Total HPP = Laba Kotor; kemudian Laba Kotor − Biaya Tetap & Operasional = Laba Bersih",
            "Omzet + Biaya Tetap = Laba Kotor; kemudian dikurangi Biaya Variabel = Laba Bersih",
            "HPP − Omzet = Laba Bersih",
            "Laba Kotor × Jumlah Hari Kerja = Laba Bersih",
          ],
          correctIndex: 0,
          explanation:
            "Penjualan dikurangi HPP menghasilkan Laba Kotor, lalu Laba Kotor dikurangi seluruh biaya tetap dan operasional menghasilkan Laba Bersih.",
        },
        {
          question:
            "Kedai Segar menjual 1.500 cup @ Rp 10.000 (HPP/biaya variabel Rp 4.800/cup). Jika total biaya tetap & operasional Rp 4.300.000, berapa Laba Kotor dan Laba Bersihnya?",
          options: [
            "Laba Kotor Rp 7.800.000 dan Laba Bersih Rp 3.500.000",
            "Laba Kotor Rp 7.200.000 dan Laba Bersih Rp 2.900.000",
            "Laba Kotor Rp 15.000.000 dan Laba Bersih Rp 7.800.000",
            "Laba Kotor Rp 10.700.000 dan Laba Bersih Rp 4.300.000",
          ],
          correctIndex: 0,
          explanation:
            "Omzet Rp 15.000.000 - HPP Rp 7.200.000 = Laba Kotor Rp 7.800.000. Dikurangi biaya tetap Rp 4.300.000 = Laba Bersih Rp 3.500.000.",
        },
        {
          question:
            "Dari kasus Kedai Segar di atas (Omzet Rp 15.000.000 dan Laba Kotor Rp 7.800.000), berapa persentase margin kotornya?",
          options: ["23,3%", "48%", "52%", "78%"],
          correctIndex: 2,
          explanation:
            "Margin kotor = Laba Kotor (Rp 7.800.000) ÷ Omzet (Rp 15.000.000) = 52%.",
        },
        {
          question:
            "Mengapa penting memantau perkembangan Laba Bersih setiap bulan, bukan hanya Laba Kotor saja?",
          options: [
            "Karena pembengkakan biaya tetap seperti sewa, gaji, listrik, atau iklan berlebih bisa membuat laba kotor habis dan usaha sebenarnya tipis atau rugi",
            "Karena Laba Kotor selalu lebih kecil daripada Laba Bersih",
            "Karena Laba Bersih tidak dipengaruhi oleh harga bahan baku",
            "Supaya toko tidak perlu menghitung jumlah barang yang terjual",
          ],
          correctIndex: 0,
          explanation:
            "Laba bersih memperlihatkan sisa keuntungan sesungguhnya setelah seluruh beban rutin bulanan dibayarkan.",
        },
      ],
    },

    // Quiz 11: Mengelola Arus Kas dan Utang-Piutang (PRO)
    {
      lessonId: "kembang-arus-kas-utang-piutang",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Mengapa usaha yang laporan penjualannya untung tetap bisa kehabisan uang tunai untuk membeli stok?",
          options: [
            "Karena sebagian penjualan masih berupa piutang tempo yang belum dibayar atau kas terikat di barang menumpuk",
            "Karena semua pembeli langsung membayar tunai saat memesan",
            "Karena pemilik mencatat seluruh arus masuk dan keluar di Buku Kas",
            "Karena harga jual terlalu jauh di atas HPP",
          ],
          correctIndex: 0,
          explanation:
            "Penjualan tempo belum menghasilkan uang tunai; jika kas keluar lebih cepat dari pelunasan piutang, toko mengalami defisit kas.",
        },
        {
          question:
            "Mas Fajar menjual Rp 12.000.000 minggu ini (Rp 5.000.000 tunai dan Rp 7.000.000 tempo 14 hari), sedangkan kas keluar kulakan & operasional Rp 7.500.000. Bagaimana posisi arus kas minggunya?",
          options: [
            "Surplus kas Rp 4.500.000",
            "Defisit kas Rp 2.500.000 karena uang tunai masuk baru Rp 5.000.000 sementara keluar Rp 7.500.000",
            "Surplus kas Rp 2.000.000",
            "Impas Rp 0",
          ],
          correctIndex: 1,
          explanation:
            "Arus kas riil = kas tunai masuk (Rp 5.000.000) - kas keluar (Rp 7.500.000) = defisit Rp 2.500.000.",
        },
        {
          question:
            "Setelah Mas Fajar mewajibkan DP 50% untuk pesanan tempo Rp 7.000.000 tersebut, berapa total kas masuk minggu itu?",
          options: [
            "Rp 5.000.000",
            "Rp 7.500.000",
            "Rp 8.500.000",
            "Rp 12.000.000",
          ],
          correctIndex: 2,
          explanation:
            "Penjualan tunai Rp 5.000.000 + DP 50% (Rp 3.500.000) = kas masuk Rp 8.500.000, berbalik surplus Rp 1.000.000.",
        },
        {
          question:
            "Aturan sehat dalam menyelaraskan piutang pelanggan dengan utang jatuh tempo ke pemasok adalah?",
          options: [
            "Waktu penagihan piutang pelanggan harus lebih cepat daripada jadwal jatuh tempo bayar ke pemasok",
            "Memberi tempo pelanggan 30 hari meski pemasok menagih tunai setiap 3 hari",
            "Tidak pernah menuliskan tanggal jatuh tempo di nota pelanggan",
            "Membayar pemasok dengan menunda pencatatan buku kas",
          ],
          correctIndex: 0,
          explanation:
            "Uang masuk yang lebih cepat daripada kewajiban bayar keluar menjaga kas tetap cair tanpa mengandalkan utang tambahan.",
        },
        {
          question:
            "Kebiasaan terbaik untuk mencegah piutang pelanggan lupa ditagih atau menumpuk tak terkendali adalah?",
          options: [
            "Mencatat nama, nominal, DP, dan jatuh tempo di Utang-Piutang serta mengingatkan sopan sebelum jatuh tempo",
            "Mengingat semua utang pelanggan hanya lewat ingatan pemilik",
            "Memberi tempo tanpa batas waktu kepada pembeli baru",
            "Menghapus nota pesanan yang belum lunas",
          ],
          correctIndex: 0,
          explanation:
            "Pencatatan jatuh tempo dan cicilan yang disiplin memudahkan penagihan tepat waktu sambil tetap menjaga hubungan baik.",
        },
      ],
    },

    // Quiz 12: Mengelola Persediaan dan Stok Barang (PRO)
    {
      lessonId: "kembang-pengelolaan-stok",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Apa risiko utama jika pelaku UMKM membiarkan stok barang menumpuk terlalu banyak di gudang untuk barang yang lambat laku?",
          options: [
            "Uang kas usaha membeku menjadi barang mengendap dan berisiko rusak atau kedaluwarsa",
            "Penjualan harian otomatis meningkat tajam",
            "Margin kotor per unit bertambah dua kali lipat",
            "Waktu pengiriman pemasok menjadi lebih cepat",
          ],
          correctIndex: 0,
          explanation:
            "Kelebihan stok mengikat uang tunai yang seharusnya bisa diputar membeli barang terlaris atau membiayai operasional.",
        },
        {
          question:
            "Apa makna penerapan metode FIFO (First In, First Out) dalam penyimpanan stok bahan atau barang dagangan?",
          options: [
            "Barang yang masuk lebih dulu diletakkan di depan untuk dikeluarkan atau dijual lebih dulu",
            "Barang yang paling baru datang wajib dijual lebih dulu daripada stok lama",
            "Barang termurah selalu dibuang paling akhir",
            "Semua barang digabung tanpa memeriksa tanggal kedaluwarsa",
          ],
          correctIndex: 0,
          explanation:
            "FIFO memastikan stok lama terjual lebih dulu sebelum menurun kualitasnya atau melewati tanggal kedaluwarsa.",
        },
        {
          question:
            "Penjualan tepung rata-rata 15 bungkus/hari, waktu kirim distributor 3 hari, dan stok pengaman diinginkan 20 bungkus. Berapa batas Stok Minimum yang harus dipasang?",
          options: [
            "35 bungkus",
            "45 bungkus",
            "65 bungkus",
            "85 bungkus",
          ],
          correctIndex: 2,
          explanation:
            "Stok Minimum = (Pemakaian harian 15 × Waktu tunggu 3 hari) + Stok pengaman 20 = 45 + 20 = 65 bungkus.",
        },
        {
          question:
            "Dalam prinsip pengendalian stok 80/20, prioritas alokasi modal belanja persediaan sebaiknya difokuskan pada?",
          options: [
            "20% jenis produk unggulan yang menyumbang sekitar 80% penjualan harian toko",
            "Membeli jumlah stok sama rata untuk seluruh barang termasuk yang laku 1 pcs per bulan",
            "Membeli barang musiman sepanjang tahun tanpa melihat mutasi",
            "Mengosongkan stok barang terlaris demi mengisi produk baru",
          ],
          correctIndex: 0,
          explanation:
            "Menjaga ketersediaan produk cepat berputar memaksimalkan omzet harian dengan perputaran kas yang sehat.",
        },
        {
          question:
            "Cara cerdas mencairkan barang lama yang sudah mengendap di Manajemen Stok kembali menjadi uang tunai adalah?",
          options: [
            "Menjadikannya paket bundling menarik bersama produk laris atau promo terbatas yang tetap aman secara kas",
            "Membiarkannya di pojok gudang hingga beberapa tahun",
            "Membeli lebih banyak barang serupa dari pemasok",
            "Menghapus data barang tersebut dari catatan stok",
          ],
          correctIndex: 0,
          explanation:
            "Bundling atau promo terukur membantu mengonversi stok mengendap kembali menjadi modal kerja tunai.",
        },
      ],
    },

    // Quiz 13: Strategi Meningkatkan Penjualan dan Mendapatkan Pelanggan (PRO)
    {
      lessonId: "kembang-strategi-penjualan",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Hambatan paling sering yang membuat calon pembeli online batal memesan dari UMKM meskipun produknya menarik adalah?",
          options: [
            "Foto tidak jelas, harga tidak ditulis terbuka, dan proses bertanya di chat terlalu lama",
            "Pembeli sudah menerima tautan Katalog Digital dengan tombol pesan cepat",
            "Toko menyertakan nota pembelian yang rapi",
            "Harga produk dicantumkan secara transparan",
          ],
          correctIndex: 0,
          explanation:
            "Kejelasan foto, daftar harga transparan, dan kemudahan order lewat Katalog Digital mempercepat keputusan membeli.",
        },
        {
          question:
            "Contoh strategi promosi terukur yang menaikkan nilai belanja tanpa merusak citra mutu produk adalah?",
          options: [
            "Menawarkan paket bundling produk utama + pelengkap dengan harga paket bernilai lebih hemat",
            "Mengobral diskon 60% setiap hari di bawah HPP",
            "Mengurangi kualitas bahan baku tanpa memberitahu pelanggan",
            "Menyembunyikan harga hingga barang selesai dikirim",
          ],
          correctIndex: 0,
          explanation:
            "Bundling membuat pembeli membeli lebih banyak item per transaksi sementara total margin tetap terjaga.",
        },
        {
          question:
            "Dapur Salsa menaikkan rata-rata order dari Rp 28.000 (120 order/bulan) menjadi Rp 38.000 (140 order/bulan) setelah memakai katalog dan bundling. Berapa kenaikan omzet bulanannya?",
          options: [
            "Rp 1.200.000",
            "Rp 1.960.000",
            "Rp 3.360.000",
            "Rp 5.320.000",
          ],
          correctIndex: 1,
          explanation:
            "Omzet baru = Rp 38.000 × 140 = Rp 5.320.000. Omzet lama = Rp 28.000 × 120 = Rp 3.360.000. Kenaikannya = Rp 1.960.000/bulan.",
        },
        {
          question:
            "Mengapa merawat pelanggan lama agar melakukan pembelian ulang lebih hemat daripada terus beriklan mencari pembeli baru?",
          options: [
            "Karena pelanggan yang sudah puas lebih mudah memesan kembali tanpa biaya akuisisi mahal serta sering merekomendasikan ke kenalan",
            "Karena pelanggan lama bersedia membayar dua kali lipat tanpa melihat barang",
            "Karena pelanggan baru tidak boleh membeli dari katalog digital",
            "Karena pelanggan lama tidak pernah membutuhkan nota",
          ],
          correctIndex: 0,
          explanation:
            "Kepercayaan yang sudah terbangun membuat repeat order jauh lebih mudah tercapai dengan biaya pemasaran rendah.",
        },
        {
          question:
            "Langkah sederhana untuk menghubungkan pembeli langsung di toko fisik dengan Katalog Digital Anda agar mudah memesan ulang adalah?",
          options: [
            "Menampilkan QR Code Katalog Digital di meja kasir, kemasan, atau kartu kecil di dalam paket",
            "Melarang pelanggan toko fisik memesan lewat WhatsApp",
            "Mengganti tautan katalog setiap hari agar sulit ditemukan",
            "Menghapus foto produk yang paling laku dari etalase",
          ],
          correctIndex: 0,
          explanation:
            "QR Code memudahkan pelanggan fisik menyimpan etalase toko Anda untuk order ulang dari rumah kapan saja.",
        },
      ],
    },

    // Quiz 14: Mengembangkan Usaha Secara Bertahap (PRO)
    {
      lessonId: "kembang-pengembangan-usaha",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question:
            "Indikator terpenting yang menunjukkan sebuah UMKM sudah layak mempertimbangkan ekspansi skala usaha adalah?",
          options: [
            "Laba bersih & arus kas positif konsisten 3–6 bulan, kapasitas produksi >80% penuh, dan SOP dasar sudah terdokumentasi",
            "Pesaing baru saja membuka cabang sehingga kita wajib ikut membuka tiga cabang sekaligus",
            "Omzet sedang turun sehingga berharap cabang baru menutupi kerugian cabang lama",
            "Belum memiliki laporan keuangan atau catatan Buku Kas sama sekali",
          ],
          correctIndex: 0,
          explanation:
            "Ekspansi yang sehat bertumpu pada bukti profitabilitas konsisten, permintaan nyata penuh, dan kesiapan standar kerja.",
        },
        {
          question:
            "Bang Rizal memilih skema cabang kedua dengan biaya tetap Rp 3.200.000/bulan (dibanding ruko Rp 6.000.000/bulan). Dengan laba kotor Rp 10.000/loyang, berapa BEP minimal cabang baru itu?",
          options: [
            "200 loyang/bulan",
            "320 loyang/bulan",
            "600 loyang/bulan",
            "1.000 loyang/bulan",
          ],
          correctIndex: 1,
          explanation:
            "BEP = Biaya tetap Rp 3.200.000 ÷ Laba kotor Rp 10.000/loyang = 320 loyang/bulan (sekitar 11 loyang/hari).",
        },
        {
          question:
            "Dengan biaya tetap cabang baru Rp 3.200.000/bulan, berapa dana cadangan operasional minimal untuk penyangga 3 bulan pertama ekspansi?",
          options: [
            "Rp 3.200.000",
            "Rp 6.400.000",
            "Rp 9.600.000",
            "Rp 12.800.000",
          ],
          correctIndex: 2,
          explanation:
            "Cadangan operasional 3 bulan = 3 × Rp 3.200.000 = Rp 9.600.000 untuk menjaga stabilitas kas selama adaptasi awal.",
        },
        {
          question:
            "Mengapa pengembangan usaha sebaiknya dilakukan bertahap (misal tambah alat produksi atau 1 titik kecil dulu) dibanding ekspansi besar mendadak?",
          options: [
            "Agar risiko beban biaya tetap tetap terkendali dan usaha utama tidak ikut terganggu jika hasil awal belum sesuai perkiraan",
            "Supaya tidak pernah mempunyai pelanggan baru",
            "Agar pemilik tidak perlu membaca Laporan Keuangan",
            "Karena penambahan alat kecil tidak perlu dihitung manfaatnya",
          ],
          correctIndex: 0,
          explanation:
            "Pertumbuhan bertahap memberi ruang uji coba nyata dan melindungi kas usaha inti dari kegagalan serentak.",
        },
        {
          question:
            "Fungsi SOP tertulis (takaran resep, standar stok, dan pelayanan nota) sebelum merekrut karyawan baru atau membuka cabang adalah?",
          options: [
            "Memastikan mutu produk, takaran HPP, dan kecepatan pelayanan tetap seragam meski tidak ditangani langsung pemilik",
            "Memperlambat proses belanja bahan baku",
            "Menghilangkan kewajiban mencatat transaksi di Buku Kas",
            "Memastikan harga jual berbeda-beda untuk setiap pegawai",
          ],
          correctIndex: 0,
          explanation:
            "Standar tertulis menjaga kualitas produk dan akurasi biaya agar usaha tetap dipercaya pelanggan saat tim bertambah.",
        },
      ],
    },
  ],

  // ===========================================================================
  // 10 BADGE PENCAPAIAN RESMI (Otomatis terbuka saat kuis materi syarat lulus)
  // ===========================================================================
  badges: [
    {
      id: "badge-penjelajah-usaha",
      title: "Penjelajah Usaha",
      description: "Menyelesaikan materi dasar kewirausahaan dan memahami siklus omzet vs laba bersih.",
      iconKey: "compass",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      requiredLessonIds: ["mulai-mengenal-dunia-usaha"],
      isActive: true,
    },
    {
      id: "badge-penemu-ide",
      title: "Penemu Ide",
      description: "Menyelesaikan materi pencarian ide usaha dari kebutuhan dan masalah sekitar.",
      iconKey: "sparkles",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      requiredLessonIds: ["mulai-menemukan-ide-usaha"],
      isActive: true,
    },
    {
      id: "badge-pengamat-pasar",
      title: "Pengamat Pasar",
      description: "Menyelesaikan materi mengenali profil calon pelanggan, kebiasaan, dan daya beli pasar.",
      iconKey: "compass",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-dunia-usaha",
      requiredLessonIds: ["mulai-mengenali-pelanggan-pasar"],
      isActive: true,
    },
    {
      id: "badge-perencana-usaha",
      title: "Perencana Usaha",
      description: "Menyelesaikan materi analisis peluang, pemetaan pesaing, SWOT, dan risiko usaha.",
      iconKey: "shield",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      requiredLessonIds: ["mulai-analisis-peluang-usaha"],
      isActive: true,
    },
    {
      id: "badge-pengelola-modal",
      title: "Pengelola Modal",
      description: "Menyelesaikan materi perhitungan modal investasi, modal kerja, dan biaya operasional.",
      iconKey: "shield",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      requiredLessonIds: ["mulai-modal-dan-persiapan"],
      isActive: true,
    },
    {
      id: "badge-ahli-hpp",
      title: "Ahli HPP",
      description: "Menyelesaikan materi perhitungan Harga Pokok Produksi (HPP) per satuan secara akurat.",
      iconKey: "award",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      requiredLessonIds: ["mulai-menghitung-hpp"],
      isActive: true,
    },
    {
      id: "badge-penentu-harga",
      title: "Penentu Harga",
      description: "Menyelesaikan materi penentuan harga jual rasional, margin, dan simulasi keuntungan.",
      iconKey: "trophy",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi-usaha",
      requiredLessonIds: ["mulai-menentukan-harga-jual"],
      isActive: true,
    },
    {
      id: "badge-pengelola-keuangan",
      title: "Pengelola Keuangan",
      description: "Menuntaskan fondasi pengelolaan kas, pemisahan uang pribadi, laba rugi, dan arus kas-piutang.",
      iconKey: "shield",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      requiredLessonIds: [
        "kembang-ramai-belum-untung",
        "kembang-pisah-uang-usaha",
        "kembang-biaya-dan-keuntungan",
        "kembang-arus-kas-utang-piutang",
      ],
      isActive: true,
    },
    {
      id: "badge-pengelola-stok",
      title: "Pengelola Stok",
      description: "Menyelesaikan materi pengelolaan persediaan, metode FIFO, dan batas stok minimum.",
      iconKey: "award",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      requiredLessonIds: ["kembang-pengelolaan-stok"],
      isActive: true,
    },
    {
      id: "badge-pengembang-usaha",
      title: "Pengembang Usaha",
      description: "Menuntaskan strategi peningkatan penjualan serta rencana pengembangan usaha bertahap.",
      iconKey: "trophy",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-kelola-usaha",
      requiredLessonIds: [
        "kembang-strategi-penjualan",
        "kembang-pengembangan-usaha",
      ],
      isActive: true,
    },
  ],
};
