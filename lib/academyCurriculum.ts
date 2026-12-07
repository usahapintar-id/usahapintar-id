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

const MULAI_LESSON_IDS = [
  "mulai-mengenal-dunia-usaha",
  "mulai-menemukan-ide-usaha",
  "mulai-analisis-peluang-usaha",
  "mulai-modal-dan-persiapan",
  "mulai-menghitung-hpp",
  "mulai-menentukan-harga-jual",
  "mulai-memulai-pemasaran",
];

const KEMBANG_LESSON_IDS = [
  "kembang-fondasi-umkm",
  "kembang-pengelolaan-keuangan",
  "kembang-hpp-dan-harga-jual",
  "kembang-pengelolaan-stok",
  "kembang-strategi-penjualan",
  "kembang-pemasaran-digital",
  "kembang-pengembangan-usaha",
];

export const KURIKULUM_AWAL_CUANKIT: AcademyCurriculumBundle = {
  tracks: [
    {
      id: "mulai-usaha",
      slug: "mulai-usaha",
      title: "Mulai Usaha",
      subtitle: "Panduan langkah demi langkah untuk calon wirausaha",
      description:
        "Memahami dasar bisnis, memilih ide realistis, menghitung modal awal dan HPP, menentukan harga jual sehat, hingga mendapatkan pembeli pertama.",
      targetAudience: "Calon wirausaha & perintis usaha baru",
      order: 1,
      requiredLessonIds: MULAI_LESSON_IDS,
      isPublished: true,
    },
    {
      id: "kembangkan-usaha",
      slug: "kembangkan-usaha",
      title: "Kembangkan Usaha",
      subtitle: "Strategi operasional, keuangan, stok, dan pemasaran untuk UMKM berjalan",
      description:
        "Menertibkan kas dan stok usaha, menjaga margin saat bahan baku naik, meningkatkan penjualan berulang, dan memperluas jangkauan lewat katalog digital.",
      targetAudience: "Pelaku UMKM yang sudah berjualan",
      order: 2,
      requiredLessonIds: KEMBANG_LESSON_IDS,
      isPublished: true,
    },
  ],
  modules: [
    {
      id: "modul-mulai-fondasi",
      trackId: "mulai-usaha",
      title: "Modul 1: Fondasi, Ide & Persiapan Modal",
      description:
        "Membangun pola pikir wirausaha dan menyaring ide bisnis berdasarkan masalah nyata di sekitar Anda.",
      order: 1,
      lessonIds: MULAI_LESSON_IDS.slice(0, 4),
      isPublished: true,
    },
    {
      id: "modul-mulai-harga-pasar",
      trackId: "mulai-usaha",
      title: "Modul 2: HPP, Harga Jual & Pemasaran Awal",
      description:
        "Memastikan harga jual menutup seluruh biaya produksi dan strategi sederhana menjangkau pembeli pertama.",
      order: 2,
      lessonIds: MULAI_LESSON_IDS.slice(4),
      isPublished: true,
    },
    {
      id: "modul-kembang-operasional",
      trackId: "kembangkan-usaha",
      title: "Modul 3: Fondasi UMKM, Kas & Pengendalian Stok",
      description:
        "Memisahkan uang usaha dari uang pribadi, membaca arus kas sehat, dan mencegah stok macet atau kehabisan bahan.",
      order: 3,
      lessonIds: KEMBANG_LESSON_IDS.slice(0, 4),
      isPublished: true,
    },
    {
      id: "modul-kembang-pertumbuhan",
      trackId: "kembangkan-usaha",
      title: "Modul 4: Penjualan, Pemasaran Digital & Skala Usaha",
      description:
        "Mendorong transaksi berulang, memanfaatkan etalase online, dan membaca laporan keuangan sebelum ekspansi.",
      order: 4,
      lessonIds: KEMBANG_LESSON_IDS.slice(4),
      isPublished: true,
    },
  ],
  lessons: [
    // ---- JALUR 1: MULAI USAHA ----
    {
      id: "mulai-mengenal-dunia-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      title: "Mengenal Dunia Usaha",
      summary: "Memahami perbedaan omzet, modal, dan keuntungan bersih sebelum memulai jualan.",
      objective:
        "Mampu membedakan penghasilan kotor dengan laba bersih serta memetakan siklus dasar usaha kecil.",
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
      moduleId: "modul-mulai-fondasi",
      title: "Menemukan Ide Usaha",
      summary: "Cara memilih ide usaha yang cocok dengan waktu, keterampilan, dan kebutuhan sekitar.",
      objective:
        "Menentukan ide usaha awal berdasarkan masalah harian pelanggan, bukan sekadar ikut-ikutan tren.",
      order: 2,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/analisis-usaha",
      toolLabel: "Cek Kecocokan Usaha",
      illustrationKey: "idea-filter",
      isPublished: true,
    },
    {
      id: "mulai-analisis-peluang-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      title: "Analisis Peluang Usaha",
      summary: "Menguji apakah suatu produk punya cukup pembeli dan kapan modal bisa kembali (BEP).",
      objective:
        "Mengukur daya serap pasar lokal, kekuatan pembeda, dan target penjualan harian minimal.",
      order: 3,
      tier: "gratis",
      durationMinutes: 5,
      toolHref: "/analisis-usaha",
      toolLabel: "Buka Analisis Usaha",
      illustrationKey: "opportunity-matrix",
      isPublished: true,
    },
    {
      id: "mulai-modal-dan-persiapan",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      title: "Modal dan Persiapan Usaha",
      summary: "Membagi modal menjadi biaya alat, bahan awal, dan dana cadangan agar usaha tidak macet.",
      objective:
        "Menyusun anggaran modal awal yang realistis termasuk dana cadangan operasional bulan pertama.",
      order: 4,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/generator-nota",
      toolLabel: "Siapkan Format Nota",
      illustrationKey: "capital-split",
      isPublished: true,
    },
    {
      id: "mulai-menghitung-hpp",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-harga-pasar",
      title: "Menghitung HPP",
      summary: "Memasukkan seluruh bahan baku, kemasan, gas, listrik, dan susut bahan ke biaya satuan.",
      objective:
        "Menghitung Harga Pokok Penjualan (HPP) per unit secara akurat tanpa melupakan biaya kecil.",
      order: 5,
      tier: "gratis",
      durationMinutes: 5,
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Buka Kalkulator HPP",
      illustrationKey: "hpp-breakdown",
      isPublished: true,
    },
    {
      id: "mulai-menentukan-harga-jual",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-harga-pasar",
      title: "Menentukan Harga Jual",
      summary: "Menetapkan margin sehat agar usaha tetap untung saat ada promo maupun fluktuasi biaya.",
      objective:
        "Menghitung harga jual yang kompetitif sekaligus menyisakan laba bersih untuk pertumbuhan usaha.",
      order: 6,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Hitung Harga di Kalkulator HPP",
      illustrationKey: "pricing-ladder",
      isPublished: true,
    },
    {
      id: "mulai-memulai-pemasaran",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-harga-pasar",
      title: "Memulai Pemasaran",
      summary: "Langkah praktis mengenalkan produk ke lingkungan terdekat dan calon pelanggan pertama.",
      objective:
        "Menyusun penawaran perdana yang jelas, mudah dipesan, dan meninggalkan kesan profesional.",
      order: 7,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/katalog",
      toolLabel: "Lihat Katalog Digital",
      illustrationKey: "first-customers",
      isPublished: true,
    },

    // ---- JALUR 2: KEMBANGKAN USAHA ----
    {
      id: "kembang-fondasi-umkm",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      title: "Fondasi Pengelolaan UMKM",
      summary: "Menertibkan batas uang pribadi vs uang toko serta bukti transaksi harian yang rapi.",
      objective:
        "Menerapkan pemisahan kas rumah tangga dan usaha serta membiasakan pencatatan tiap transaksi.",
      order: 8,
      tier: "gratis",
      durationMinutes: 4,
      toolHref: "/generator-nota",
      toolLabel: "Buat Nota Transaksi",
      illustrationKey: "umkm-pillars",
      isPublished: true,
    },
    {
      id: "kembang-pengelolaan-keuangan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      title: "Pengelolaan Keuangan",
      summary: "Membaca arus kas masuk dan keluar agar usaha ramai tidak berakhir kekurangan modal.",
      objective:
        "Mengelola pos pemasukan, biaya operasional rutin, dan kewajiban utang-piutang secara disiplin.",
      order: 9,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/buku-kas",
      toolLabel: "Buka Buku Kas Harian",
      illustrationKey: "cashflow-loop",
      isPublished: true,
    },
    {
      id: "kembang-hpp-dan-harga-jual",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      title: "HPP dan Harga Jual",
      summary: "Menyesuaikan ulang HPP saat harga bahan naik dan membuat paket bundling yang lebih cuan.",
      objective:
        "Menjaga margin keuntungan tetap aman tanpa langsung kehilangan pembeli saat biaya pemasok berubah.",
      order: 10,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Evaluasi di Kalkulator HPP",
      illustrationKey: "margin-tuning",
      isPublished: true,
    },
    {
      id: "kembang-pengelolaan-stok",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      title: "Pengelolaan Stok",
      summary: "Menentukan batas stok minimum dan mengenali barang cepat laku vs barang mengendap.",
      objective:
        "Mengendalikan perputaran barang masuk/keluar agar uang kas tidak membeku di gudang.",
      order: 11,
      tier: "pro",
      durationMinutes: 4,
      toolHref: "/stok",
      toolLabel: "Buka Manajemen Stok",
      illustrationKey: "stock-alert",
      isPublished: true,
    },
    {
      id: "kembang-strategi-penjualan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-pertumbuhan",
      title: "Strategi Penjualan",
      summary: "Meningkatkan nilai rata-rata belanja pelanggan dan mendorong pembelian ulang yang konsisten.",
      objective:
        "Menerapkan teknik penawaran paket, tindak lanjut nota, dan layanan purna jual sederhana.",
      order: 12,
      tier: "pro",
      durationMinutes: 4,
      toolHref: "/generator-nota",
      toolLabel: "Kelola Nota & Pelanggan",
      illustrationKey: "sales-funnel",
      isPublished: true,
    },
    {
      id: "kembang-pemasaran-digital",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-pertumbuhan",
      title: "Pemasaran Digital",
      summary: "Menampilkan daftar produk yang rapi dengan foto jelas, harga transparan, dan order WhatsApp.",
      objective:
        "Mempermudah pelanggan memesan ulang melalui katalog digital dan tautan yang mudah dibagikan.",
      order: 13,
      tier: "pro",
      durationMinutes: 4,
      toolHref: "/katalog",
      toolLabel: "Kelola Katalog Digital",
      illustrationKey: "digital-catalog",
      isPublished: true,
    },
    {
      id: "kembang-pengembangan-usaha",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-pertumbuhan",
      title: "Pengembangan Usaha",
      summary: "Membaca laporan keuangan untuk memutuskan kapan aman menambah cabang, alat, atau karyawan.",
      objective:
        "Menggunakan indikator kesehatan arus kas dan margin laba sebelum mengambil keputusan ekspansi.",
      order: 14,
      tier: "pro",
      durationMinutes: 5,
      toolHref: "/laporan",
      toolLabel: "Buka Laporan Keuangan",
      illustrationKey: "scale-roadmap",
      isPublished: true,
    },
  ],
  contents: [
    // 1. Mengenal dunia usaha
    {
      lessonId: "mulai-mengenal-dunia-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "business-map",
      illustrationTitle: "Alur Uang Usaha Sehat",
      illustrationCaption:
        "Uang hasil jualan (omzet) harus dipotong modal bahan dan biaya rutin dulu sebelum menjadi keuntungan bersih.",
      toolHref: "/simulasi",
      toolLabel: "Coba Simulasi Usaha",
      sections: [
        {
          heading: "Bisnis Bukan Sekadar Ramai Pembeli",
          body: "Banyak pemula mengira usaha sudah berhasil ketika dagangan laku keras setiap hari. Padahal, uang yang masuk ke laci kasir masih berisi uang pengganti modal bahan, biaya operasional, dan sebagian kecil laba bersih.",
          bullets: [
            "Omzet adalah total seluruh uang penjualan sebelum dikurangi biaya apa pun.",
            "Laba kotor adalah selisih penjualan setelah dikurangi modal bahan langsung (HPP).",
            "Laba bersih adalah sisa uang setelah seluruh biaya rutin seperti listrik, sewa, dan kemasan dibayar.",
          ],
        },
        {
          heading: "Siklus Putaran Modal Harian",
          body: "Usaha kecil bisa bertahan lama jika uang hasil jualan hari ini diputar kembali untuk belanja stok besok. Mengambil semua uang laci kasir untuk keperluan rumah tangga akan menghentikan putaran usaha.",
          bullets: [
            "Pisahkan dompet atau rekening khusus uang usaha sejak hari pertama.",
            "Sisihkan minimal porsi pengganti modal terlebih dahulu sebelum menikmati keuntungan.",
          ],
        },
      ],
      caseStudy: {
        title: "Warung Es Teh Mbak Rina",
        businessType: "Minuman Segar Harian",
        scenario:
          "Hari ini Mbak Rina menjual 80 gelas es teh seharga Rp 5.000 per gelas sehingga mengantongi uang masuk Rp 400.000.",
        calculation:
          "Total uang Rp 400.000 itu adalah omzet. Modal bahan + es + gelas sekitar Rp 176.000 dan biaya listrik/sewa harian Rp 35.000. Jadi keuntungan bersih sebenarnya Rp 189.000.",
        takeaway:
          "Mbak Rina hanya boleh memakai bagian laba bersih, sedangkan Rp 211.000 tetap disimpan sebagai modal putar esok hari.",
      },
    },
    // 2. Menemukan ide usaha
    {
      lessonId: "mulai-menemukan-ide-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "idea-filter",
      illustrationTitle: "Tiga Saringan Ide Usaha",
      illustrationCaption:
        "Ide yang kuat mempertemukan kebutuhan nyata pasar, kemampuan Anda mengeksekusi, dan kecukupan modal awal.",
      toolHref: "/analisis-usaha",
      toolLabel: "Cek Kecocokan Usaha",
      sections: [
        {
          heading: "Berangkat dari Masalah di Sekitar",
          body: "Ide usaha paling cepat menghasilkan penjualan bukan yang paling unik, melainkan yang paling dibutuhkan orang di sekitar Anda. Amati keluhan kecil tetangga, pekerja kantor, atau mahasiswa setempat.",
          bullets: [
            "Apakah orang sekitar kesulitan mencari sarapan praktis di pagi hari?",
            "Apakah tetangga butuh layanan antar galon, cuci sepatu, atau kue hantaran mendadak?",
            "Masalah berulang melahirkan pembelian berulang.",
          ],
        },
        {
          heading: "Saring dengan Kemampuan & Waktu Anda",
          body: "Sesuaikan jenis usaha dengan jam luang dan keahlian yang sudah Anda miliki hari ini agar tidak perlu belajar dari nol sambil menanggung biaya tinggi.",
          bullets: [
            "Jika waktu terbatas (usaha sampingan), pilih sistem pre-order agar bahan tidak terbuang.",
            "Mulai dari 1 sampai 3 produk andalan dulu sebelum memperbanyak varian.",
          ],
        },
      ],
      caseStudy: {
        title: "Katering Lauk Harian Pak Budi",
        businessType: "Kuliner Rumahan Pre-Order",
        scenario:
          "Pak Budi pandai memasak dan melihat banyak pekerja di kompleknya pulang malam tanpa sempat memasak makan malam.",
        calculation:
          "Alih-alih membuka warung makan dengan sewa ruko Rp 15 juta/tahun, ia menawarkan paket 2 lauk rumahan sistem pre-order lewat grup WhatsApp warga dengan modal bahan harian Rp 300.000.",
        takeaway:
          "Produk langsung laku 20 porsi pada hari kedua karena menjawab masalah nyata dengan risiko stok sisa hampir nol.",
      },
    },
    // 3. Analisis peluang usaha
    {
      lessonId: "mulai-analisis-peluang-usaha",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "opportunity-matrix",
      illustrationTitle: "Cek Kelayakan & Titik Impas",
      illustrationCaption:
        "Pastikan target penjualan harian realistis dibanding jumlah calon pembeli yang lewat atau terjangkau setiap hari.",
      toolHref: "/analisis-usaha",
      toolLabel: "Buka Analisis Usaha",
      sections: [
        {
          heading: "Tiga Pertanyaan Uji Peluang",
          body: "Sebelum mengeluarkan uang untuk membeli peralatan, uji ide Anda lewat tiga ukuran praktis agar tidak menebak-nebak pasar.",
          bullets: [
            "Siapa pembeli spesifiknya dan di mana mereka biasa berkumpul?",
            "Berapa kisaran harga yang wajar mereka bayar tanpa berpikir lama?",
            "Apa alasan pembeli memilih produk Anda dibanding penjual yang sudah ada?",
          ],
        },
        {
          heading: "Mengukur Target Penjualan Minimal (BEP)",
          body: "Titik impas atau Break-Even Point (BEP) menunjukkan berapa unit minimal yang harus terjual dalam sebulan supaya usaha tidak rugi. Bandingkan angka itu dengan kemampuan produksi Anda.",
          bullets: [
            "Jika BEP menuntut 40 porsi/hari namun lingkungan sekitar hanya punya 30 calon pembeli, pertimbangkan ubah lokasi atau turunkan biaya tetap.",
          ],
        },
      ],
      caseStudy: {
        title: "Gerai Kopi Susu Dekat Sekolah",
        businessType: "Minuman Kemasan",
        scenario:
          "Siti ingin menyewa teras minimarket Rp 900.000/bulan untuk berjualan kopi susu Rp 12.000 dengan margin Rp 5.000 per cup.",
        calculation:
          "BEP sewa saja = Rp 900.000 / Rp 5.000 = 180 cup per bulan (6 cup/hari). Setelah mengobservasi lokasi selama 3 sore, ada lebih dari 250 orang lewat per jam.",
        takeaway:
          "Target minimal 6 cup/hari sangat masuk akal dibanding keramaian lokasi sehingga peluang layak dijalankan.",
      },
    },
    // 4. Modal dan persiapan usaha
    {
      lessonId: "mulai-modal-dan-persiapan",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "capital-split",
      illustrationTitle: "Pembagian 3 Pos Modal Awal",
      illustrationCaption:
        "Jangan habiskan seluruh modal untuk peralatan; sisakan dana kerja dan cadangan untuk minggu-minggu pertama.",
      toolHref: "/generator-nota",
      toolLabel: "Siapkan Format Nota",
      sections: [
        {
          heading: "Membagi Modal ke Tiga Pos Aman",
          body: "Kesalahan umum pemula adalah menghabiskan hampir semua uang untuk beli mesin, etalase, atau dekorasi mahal, lalu kehabisan dana saat harus membeli bahan baku minggu kedua.",
          bullets: [
            "Pos Alat Kerja (maksimal 50%): peralatan inti yang benar-benar memproduksi barang.",
            "Pos Bahan & Kemasan Awal (30%): bahan untuk produksi gelombang pertama.",
            "Pos Dana Cadangan Operasional (20%): penyangga saat penjualan minggu pertama belum ramai.",
          ],
        },
        {
          heading: "Persiapan Administrasi Ringkas",
          body: "Siapkan alat pencatatan sederhana sejak hari pertama menerima pembayaran, termasuk kop nota atau struk agar pembeli merasa yakin bertransaksi.",
          bullets: [
            "Siapkan akun pembayaran terpisah (rekening atau dompet digital khusus usaha).",
            "Gunakan format nota rapi untuk pesanan satuan maupun pesanan partai kecil.",
          ],
        },
      ],
      caseStudy: {
        title: "Usaha Dimsum Rumahan Modal Rp 2 Juta",
        businessType: "Makanan Siap Saji",
        scenario:
          "Andi memiliki total tabungan Rp 2.000.000 untuk memulai jualan dimsum beku dan kukus.",
        calculation:
          "Andi mengalokasikan Rp 850.000 untuk klakat kukusan dan timbangan, Rp 700.000 untuk bahan 200 pcs dimsum + kemasan, dan menyimpan Rp 450.000 sebagai dana cadangan.",
        takeaway:
          "Ketika pesanan minggu pertama masih pelan, usaha Andi tetap berjalan tenang karena tidak terjebak kehabisan uang belanja.",
      },
    },
    // 5. Menghitung HPP
    {
      lessonId: "mulai-menghitung-hpp",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-harga-pasar",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "hpp-breakdown",
      illustrationTitle: "Tiga Komponen Penyusun HPP",
      illustrationCaption:
        "HPP yang akurat menjumlahkan bahan baku utama, kemasan per unit, dan porsi biaya produksi per batch.",
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Buka Kalkulator HPP",
      sections: [
        {
          heading: "Apa Saja yang Masuk HPP?",
          body: "HPP adalah total biaya nyata untuk menghasilkan satu produk hingga siap diserahkan ke pembeli. Melupakan kemasan, saus, stiker, atau gas membuat keuntungan terlihat besar di atas kertas padahal kas terus menipis.",
          bullets: [
            "Bahan baku utama & bumbu/bahan pelengkap yang ikut habis.",
            "Kemasan langsung: kotak, gelas, sendok plastik, kantong, dan stiker label.",
            "Biaya produksi langsung: gas elpiji, listrik oven/kulkas, atau ongkos tenaga produksi.",
          ],
        },
        {
          heading: "Cara Mudah Menghitung dari 1 Resep (Batch)",
          body: "Timbang atau catat total biaya satu kali masak atau satu kali pembuatan, lalu bagi dengan jumlah produk layak jual yang benar-benar dihasilkan.",
          bullets: [
            "Jika satu adonan menghasilkan 25 roti namun 1 roti sering rusak saat diuji, bagi total biaya dengan 24 roti layak jual.",
          ],
        },
      ],
      caseStudy: {
        title: "Donat Kentang Bu Sari (1 Resep = 20 Pcs)",
        businessType: "Roti & Kue Rumahan",
        scenario:
          "Bu Sari berbelanja tepung, kentang, telur, gula, dan minyak goreng seharga Rp 44.000 untuk satu adonan isi 20 donat.",
        calculation:
          "Ditambah kotak dus & kertas alas Rp 12.000 serta porsi gas + topping Rp 14.000, total biaya batch = Rp 70.000. Dibagi 20 pcs = HPP Rp 3.500/pcs.",
        takeaway:
          "Jika Bu Sari sebelumnya mengira modal hanya Rp 2.200/pcs (bahan saja), ia hampir kehilangan Rp 1.300 di setiap donat yang terjual.",
      },
    },
    // 6. Menentukan harga jual
    {
      lessonId: "mulai-menentukan-harga-jual",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-harga-pasar",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "pricing-ladder",
      illustrationTitle: "Tangga Pembentukan Harga Jual",
      illustrationCaption:
        "Harga jual ideal berdiri di atas HPP, biaya operasional, dan target margin laba yang tahan terhadap promo.",
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Hitung Harga di Kalkulator HPP",
      sections: [
        {
          heading: "Hindari Perang Harga Buta",
          body: "Menetapkan harga semata-mata lebih murah dari pesaing tanpa melihat HPP sangat berbahaya. Penjual dengan modal bahan besar akan menang dalam perang harga, sedangkan pelaku usaha kecil akan kehabisan napas.",
          bullets: [
            "Gunakan HPP sebagai batas lantai harga terbawah.",
            "Tambahkan margin sehat (umumnya 30%–50% untuk kuliner/ritel cepat, menyesuaikan pasar) untuk menutup operasional dan menghasilkan laba.",
          ],
        },
        {
          heading: "Memasukkan Ruang Diskon atau Komisi",
          body: "Jika kelak produk masuk aplikasi pesan-antar atau dititipkan ke reseller, harga jual harus sudah memperhitungkan ruang komisi agar Anda tidak rugi saat memberi diskon.",
          bullets: [
            "Bedakan harga jual langsung di toko dengan harga khusus reseller atau platform berpotongan komisi.",
          ],
        },
      ],
      caseStudy: {
        title: "Menetapkan Harga Donat Bu Sari (HPP Rp 3.500)",
        businessType: "Roti & Kue Rumahan",
        scenario:
          "HPP donat Bu Sari Rp 3.500 per buah. Harga pasaran kue sejenis di sekitar tempat tinggalnya Rp 5.000–Rp 6.000.",
        calculation:
          "Dengan harga jual Rp 5.500/pcs, margin kotor adalah Rp 2.000/pcs (sekitar 36% dari harga jual). Paket isi 6 dijual Rp 30.000 (Rp 5.000/pcs) tetap menyisakan laba Rp 9.000 per kotak.",
        takeaway:
          "Harga tetap menarik di mata pembeli sekaligus punya ruang untuk promo paket isi 6 tanpa menggerus modal.",
      },
    },
    // 7. Memulai pemasaran
    {
      lessonId: "mulai-memulai-pemasaran",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-harga-pasar",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "first-customers",
      illustrationTitle: "Jalur Mendapat 10 Pembeli Pertama",
      illustrationCaption:
        "Mulai dari lingkaran orang terdekat, buat foto produk yang jelas, dan permudah cara pemesanan.",
      toolHref: "/katalog",
      toolLabel: "Lihat Katalog Digital",
      sections: [
        {
          heading: "Lingkaran Terdekat adalah Penguji Terbaik",
          body: "Tidak perlu langsung beriklan besar-besaran pada minggu pertama. Pembeli awal biasanya datang dari teman kerja, keluarga, grup lingkungan, atau pelanggan lama yang sudah percaya pada Anda.",
          bullets: [
            "Siapkan 1 pesan penawaran singkat berisi: nama produk, keunggulan utama, harga jelas, dan tombol/cara pesan.",
            "Minta masukan jujur dari 5–10 pembeli pertama mengenai rasa, porsi, atau kemasan.",
          ],
        },
        {
          heading: "Buat Pembeli Mudah Memesan & Mengingat",
          body: "Banyak calon pembeli batal membeli hanya karena harus bertanya harga atau bingung cara transfer. Tampilkan daftar harga secara ringkas dan sertakan kontak yang aktif.",
          bullets: [
            "Cantumkan nama toko atau usaha di kemasan maupun nota penjualan agar mudah dicari saat ingin pesan ulang.",
          ],
        },
      ],
      caseStudy: {
        title: "Peluncuran Sambal Kemasan Mbak Dewi",
        businessType: "Produk Kemasan UMKM",
        scenario:
          "Mbak Dewi merilis sambal cumi botol 150g seharga Rp 25.000 dan ingin mendapatkan penjualan minggu pertama tanpa biaya iklan.",
        calculation:
          "Ia membagikan foto produk berlatar bersih plus promo paket 2 botol Rp 47.000 ke 35 kontak WhatsApp dan 2 grup kantor. Hasilnya 14 botol terjual (omzet Rp 338.000) dalam 3 hari.",
        takeaway:
          "Kejelasan foto, harga, dan kemudahan memesan lewat satu pesan singkat jauh lebih efektif daripada promosi bertele-tele.",
      },
    },

    // ---- JALUR 2: KEMBANGKAN USAHA ----
    // 8. Fondasi pengelolaan UMKM
    {
      lessonId: "kembang-fondasi-umkm",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      tier: "gratis",
      isPublished: true,
      illustrationKey: "umkm-pillars",
      illustrationTitle: "Tiga Pilar UMKM Tertib",
      illustrationCaption:
        "Pemisahan kas, bukti transaksi yang konsisten, dan jadwal evaluasi mingguan menjadi pondasi usaha naik kelas.",
      toolHref: "/generator-nota",
      toolLabel: "Buat Nota Transaksi",
      sections: [
        {
          heading: "Menghentikan Kebocoran Kecil Harian",
          body: "Saat penjualan mulai ramai, kebocoran paling sering bukan karena barang hilang, melainkan belanja kecil-kecilan tanpa catatan dan pemakaian uang kas usaha untuk keperluan pribadi.",
          bullets: [
            "Tentukan gaji pemilik dalam jumlah tetap tiap minggu/bulan, jangan mengambil kas seenaknya.",
            "Biasakan menerbitkan nota atau mencatat setiap order, termasuk pesanan DP dan jatuh tempo.",
          ],
        },
        {
          heading: "Ritme Evaluasi 15 Menit per Minggu",
          body: "Sisihkan waktu setiap hari Minggu sore untuk memeriksa catatan minggu berjalan: produk mana paling laris, berapa total pemasukan tunai vs transfer, dan tagihan mana yang belum lunas.",
          bullets: [
            "Keputusan bisnis yang cepat lahir dari catatan rapi, bukan sekadar ingatan.",
          ],
        },
      ],
      caseStudy: {
        title: "Laundry Kiloan Mas Hendra",
        businessType: "Jasa Harian",
        scenario:
          "Omzet laundry Mas Hendra mencapai Rp 12 juta/bulan, tetapi akhir bulan sering bingung ke mana larinya uang tunai.",
        calculation:
          "Setelah mewajibkan nota tertulis untuk setiap pelanggan serta memisahkan gaji pribadi Rp 3,5 juta/bulan di rekening terpisah, ditemukan Rp 1,4 juta sebelumnya habis untuk jajan dan belanja mendadak tak tercatat.",
        takeaway:
          "Uang usaha langsung lebih mudah dipantau tanpa harus menurunkan gaya hidup, cukup dengan membatasi pengambilan kas lewat gaji tetap.",
      },
    },
    // 9. Pengelolaan keuangan (PRO)
    {
      lessonId: "kembang-pengelolaan-keuangan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      tier: "pro",
      isPublished: true,
      illustrationKey: "cashflow-loop",
      illustrationTitle: "Arus Kas Sehat vs Laba di Kertas",
      illustrationCaption:
        "Penjualan kredit (tempo) memang tercatat sebagai omzet, tetapi belum tentu menjadi uang tunai di tangan.",
      toolHref: "/buku-kas",
      toolLabel: "Buka Buku Kas Harian",
      sections: [
        {
          heading: "Mengapa Usaha Untung Bisa Kekurangan Uang Tunai?",
          body: "Usaha bisa terlihat untung di catatan penjualan, namun kas menipis karena terlalu banyak piutang pelanggan yang belum dibayar atau uang tertahan di stok barang menumpuk.",
          bullets: [
            "Catat arus masuk dan keluar di Buku Kas berdasarkan tanggal uang benar-benar berpindah.",
            "Kelompokkan metode bayar (Tunai, Transfer, QRIS) agar pengecekan saldo rekening dan laci kas cepat.",
          ],
        },
        {
          heading: "Mengendalikan Utang Usaha & Piutang Pelanggan",
          body: "Beri batas waktu jelas untuk pelanggan yang mengambil tempo. Catat setiap cicilan yang masuk dan sisanya agar tidak ada tagihan terlewat.",
          bullets: [
            "Usahakan uang masuk dari pelanggan lebih cepat daripada jadwal jatuh tempo bayar supplier.",
          ],
        },
      ],
      caseStudy: {
        title: "Toko Sembako & Pemasok Warung",
        businessType: "Perdagangan Ritel",
        scenario:
          "Toko menjual beras senilai Rp 8 juta ke beberapa warung makan dengan sistem bayar 14 hari, sementara distributor menagih tunai setiap minggu.",
        calculation:
          "Meskipun laba bersih tercatat Rp 1,2 juta, toko mengalami defisit kas Rp 4 juta pada minggu kedua karena uang pelanggan belum cair.",
        takeaway:
          "Dengan mencatat tempo di Utang-Piutang dan membatasi tempo maksimal 7 hari atau DP 50%, perputaran Buku Kas kembali positif.",
      },
    },
    // 10. HPP dan harga jual lanjutan (PRO)
    {
      lessonId: "kembang-hpp-dan-harga-jual",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      tier: "pro",
      isPublished: true,
      illustrationKey: "margin-tuning",
      illustrationTitle: "Menjaga Margin Saat Biaya Naik",
      illustrationCaption:
        "Alih-alih langsung menaikkan harga secara drastis, kombinasikan peninjauan porsi, pembelian grosir, dan paket bundling.",
      toolHref: "/kalkulator-hpp#kalkulator",
      toolLabel: "Evaluasi di Kalkulator HPP",
      sections: [
        {
          heading: "Audit HPP Berkala Setiap 3 Bulan",
          body: "Harga bahan baku seperti gula, minyak, kemasan, atau ongkos kirim pemasok sering naik diam-diam 5%–10%. Jika harga jual tidak dievaluasi berkala, margin laba Anda tergerus tanpa terasa.",
          bullets: [
            "Periksa 3 bahan baku dengan porsi biaya terbesar pada produk terlaris Anda.",
            "Hitung ulang HPP setiap kali ada kenaikan harga pemasok di atas 5%.",
          ],
        },
        {
          heading: "Strategi Menu & Bundling untuk Menjaga Cuan",
          body: "Saat harga satu produk utama sulit dinaikkan, gabungkan dengan produk pendamping ber-margin tinggi (misalnya minuman atau saus tambahan) dalam satu paket hemat.",
          bullets: [
            "Paket bundling menaikkan total belanja per transaksi sekaligus menjaga persentase margin gabungan tetap sehat.",
          ],
        },
      ],
      caseStudy: {
        title: "Kedai Ayam Geprek Hadapi Kenaikan Harga Cabai",
        businessType: "Kuliner Harian",
        scenario:
          "Kenaikan harga cabai dan minyak membuat HPP seporsi nasi ayam geprek naik dari Rp 9.500 menjadi Rp 11.000, sementara harga jual Rp 15.000.",
        calculation:
          "Laba kotor turun dari Rp 5.500 menjadi Rp 4.000 per porsi. Kedai menambahkan paket 'Geprek + Es Teh' seharga Rp 18.000 (HPP Es Teh Rp 1.500) sehingga total HPP Rp 12.500 dan laba naik kembali ke Rp 5.500.",
        takeaway:
          "Pelanggan merasa mendapat nilai lebih lewat paket lengkap, sedangkan keuntungan usaha tetap terlindungi.",
      },
    },
    // 11. Pengelolaan stok (PRO)
    {
      lessonId: "kembang-pengelolaan-stok",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      tier: "pro",
      isPublished: true,
      illustrationKey: "stock-alert",
      illustrationTitle: "Batas Aman Stok & Barang Mengendap",
      illustrationCaption:
        "Tetapkan stok minimum agar tidak kehabisan produk terlaris, dan hindari menimbun barang lambat laku.",
      toolHref: "/stok",
      toolLabel: "Buka Manajemen Stok",
      sections: [
        {
          heading: "Bahaya Kehabisan Stok vs Kelebihan Stok",
          body: "Kehabisan stok membuat pembeli pindah ke toko lain, sedangkan kelebihan stok mengikat uang tunai menjadi barang yang berisiko rusak, kedaluwarsa, atau ketinggalan tren.",
          bullets: [
            "Gunakan aturan FIFO (First In, First Out): barang yang masuk duluan dijual lebih dulu.",
            "Tetapkan angka Stok Minimum berdasarkan lama waktu pengiriman pemasok.",
          ],
        },
        {
          heading: "Membagi Barang dengan Prinsip 80/20",
          body: "Biasanya 20% jenis produk menyumbang 80% pemasukan toko. Pastikan produk bintang tersebut selalu tersedia, sedangkan barang yang lambat berputar tidak perlu dibeli dalam jumlah besar.",
          bullets: [
            "Lakukan stok opname singkat seminggu sekali untuk mencocokkan fisik rak dan catatan sistem.",
          ],
        },
      ],
      caseStudy: {
        title: "Toko Hijab & Aksesori Farah",
        businessType: "Fesyen UMKM",
        scenario:
          "Farah biasa menyetok semua 15 warna kerudung masing-masing 20 pcs. Akibatnya Rp 9 juta uang kas tertahan di 7 warna kurang diminati.",
        calculation:
          "Setelah mengecek mutasi stok, 5 warna netral menyumbang 75% penjualan. Farah menyetok 30 pcs untuk warna favorit (batas minimum 8 pcs) dan hanya 5 pcs untuk warna musiman.",
        takeaway:
          "Modal yang sebelumnya mengendap Rp 4,5 juta bisa dialihkan untuk mempercepat perputaran produk terlaris.",
      },
    },
    // 12. Strategi penjualan (PRO)
    {
      lessonId: "kembang-strategi-penjualan",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-pertumbuhan",
      tier: "pro",
      isPublished: true,
      illustrationKey: "sales-funnel",
      illustrationTitle: "Tiga Cara Menaikkan Penjualan Tanpa Tambah Iklan",
      illustrationCaption:
        "Pertumbuhan omzet paling hemat biaya datang dari menaikkan nilai order dan mengajak pembeli lama kembali lagi.",
      toolHref: "/generator-nota",
      toolLabel: "Kelola Nota & Pelanggan",
      sections: [
        {
          heading: "Tiga Tuas Kenaikan Omzet",
          body: "Untuk menggandakan omzet, Anda tidak wajib menggandakan jumlah pembeli baru. Ada tiga jalur yang lebih hemat biaya pemasaran:",
          bullets: [
            "Naikkan jumlah pembeli baru lewat rekomendasi pelanggan puas.",
            "Naikkan rata-rata nilai belanja (cross-sell/upsell ukuran besar atau produk pelengkap).",
            "Naikkan frekuensi belanja ulang dengan pengingat rutin ke pelanggan lama.",
          ],
        },
        {
          heading: "Memanfaatkan Riwayat Transaksi untuk Follow Up",
          body: "Pelanggan yang pernah puas bertransaksi dengan nota yang jelas jauh lebih mudah membeli lagi ketika diingatkan secara sopan saat ada stok baru atau promo berkala.",
          bullets: [
            "Simpan riwayat pelanggan beserta produk favoritnya untuk penawaran yang relevan.",
          ],
        },
      ],
      caseStudy: {
        title: "Toko Kopi Bubuk Nusantara",
        businessType: "Kopi Kemasan",
        scenario:
          "Rata-rata pelanggan membeli 1 bungkus kopi 250g seharga Rp 45.000 per kedatangan, dan jarang ditindaklanjuti setelah membayar.",
        calculation:
          "Dengan menawarkan kemasan 500g hemat Rp 82.000 serta mengirim pesan ramah di minggu ke-3 bagi pelanggan yang tercatat di riwayat nota, 30% pelanggan melakukan repeat order.",
        takeaway:
          "Omzet bulanan naik 38% tanpa biaya akuisisi pembeli baru.",
      },
    },
    // 13. Pemasaran digital (PRO)
    {
      lessonId: "kembang-pemasaran-digital",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-pertumbuhan",
      tier: "pro",
      isPublished: true,
      illustrationKey: "digital-catalog",
      illustrationTitle: "Etalase Digital & Pemesanan Cepat",
      illustrationCaption:
        "Katalog yang rapi menghilangkan hambatan tanya-jawab panjang dan mempercepat transaksi via WhatsApp.",
      toolHref: "/katalog",
      toolLabel: "Kelola Katalog Digital",
      sections: [
        {
          heading: "Mengubah Chat Panjang Menjadi Order Instan",
          body: "Banyak calon pelanggan mundur saat harus menanyakan harga satu per satu dan menunggu balasan foto produk di chat. Tautan katalog digital menyelesaikan masalah ini secara otomatis.",
          bullets: [
            "Gunakan foto produk dengan pencahayaan terang dan latar belakang bersih.",
            "Tulis nama produk, harga per satuan, dan status stok tersedia dengan jujur.",
          ],
        },
        {
          heading: "Menghubungkan Offline & Online dengan QR Code",
          body: "Tempel QR Code etalase di meja kasir, spanduk, atau sisipkan kartu kecil di dalam paket pengiriman agar pembeli di toko fisik bisa melihat semua varian lain kapan saja.",
          bullets: [
            "Satu tautan katalog bisa dibagikan ke bio media sosial, status WhatsApp, maupun grup komunitas.",
          ],
        },
      ],
      caseStudy: {
        title: "Toko Kue Kering Dapur Laila",
        businessType: "Hampers & Kue Kering",
        scenario:
          "Menjelang musim ramai, admin kewalahan mengirim 20 foto harga toples berulang kali di WhatsApp.",
        calculation:
          "Setelah menaruh semua produk ke Katalog Digital CuanKit dan membalas chat cukup dengan 1 tautan katalog, waktu respons turun dari 15 menit menjadi 1 menit dan tingkat jadi beli naik.",
        takeaway:
          "Etalase digital yang rapi membuat UMKM kecil tampil profesional layaknya toko besar.",
      },
    },
    // 14. Pengembangan usaha (PRO)
    {
      lessonId: "kembang-pengembangan-usaha",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-pertumbuhan",
      tier: "pro",
      isPublished: true,
      illustrationKey: "scale-roadmap",
      illustrationTitle: "Indikator Kesiapan Ekspansi Usaha",
      illustrationCaption:
        "Ekspansi yang sehat bertumpu pada arus kas positif konsisten, SOP sederhana, dan cadangan dana aman.",
      toolHref: "/laporan",
      toolLabel: "Buka Laporan Keuangan",
      sections: [
        {
          heading: "Kapan Saat yang Tepat Membesar?",
          body: "Menambah cabang, menyewa ruko lebih luas, atau merekrut karyawan sebelum fondasi kuat justru sering membuat laba bersih menyusut. Pastikan tiga syarat kesiapan ini terpenuhi lebih dulu.",
          bullets: [
            "Laba bersih positif konsisten minimal 3 hingga 6 bulan berturut-turut di laporan keuangan.",
            "Kapasitas produksi saat ini sudah penuh (>80%) sehingga menolak banyak pesanan nyata.",
            "Dana cadangan operasional cukup membiayai gaji dan sewa minimal 3 bulan pertama ekspansi.",
          ],
        },
        {
          heading: "Standarisasi Sebelum Duplikasi",
          body: "Tuliskan takaran resep, standar pelayanan nota, dan batas stok minimum dalam catatan singkat agar kualitas tetap sama saat dikerjakan oleh tim baru.",
          bullets: [
            "Kembangkan usaha bertahap: tambah jam buka atau titik titip jual sebelum menyewa tempat baru mahal.",
          ],
        },
      ],
      caseStudy: {
        title: "Kedai Bakmi Ekspansi ke Gerobak Kedua",
        businessType: "Kuliner Waralaba Mandiri",
        scenario:
          "Pemilik kedai bakmi ingin langsung membuka 3 cabang baru sekaligus menggunakan pinjaman modal penuh.",
        calculation:
          "Setelah meninjau laporan arus kas dan cadangan modal, ia memilih membuka 1 gerobak kedua dulu memakai 60% akumulasi laba ditahan dan SOP takaran bumbu tertulis.",
        takeaway:
          "Cabang kedua mencapai BEP dalam 4 bulan tanpa membebani kas cabang utama.",
      },
    },
  ],
  quizzes: [
    // Quiz 1
    {
      lessonId: "mulai-mengenal-dunia-usaha",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Jika warung menjual barang senilai total Rp 500.000 hari ini, angka Rp 500.000 disebut?",
          options: ["Laba bersih", "Omzet penjualan", "Dana cadangan", "Modal tetap"],
          correctIndex: 1,
          explanation: "Omzet adalah total seluruh uang penjualan sebelum dikurangi modal bahan dan biaya operasional.",
        },
        {
          question: "Mengapa pemilik usaha tidak boleh mengambil seluruh uang dari laci kasir untuk belanja rumah tangga?",
          options: [
            "Agar uang kasir selalu tampak penuh",
            "Karena sebagian besar uang tersebut harus diputar kembali untuk belanja stok besok",
            "Karena kasir tidak boleh kosong di malam hari",
            "Supaya harga jual produk otomatis turun",
          ],
          correctIndex: 1,
          explanation: "Uang laci kasir berisi modal putar yang wajib digunakan membeli bahan/stok berikutnya agar usaha tidak macet.",
        },
        {
          question: "Apa yang dimaksud dengan laba bersih usaha?",
          options: [
            "Total pemasukan sebelum dikurangi apa pun",
            "Selisih harga jual dengan modal bahan saja",
            "Sisa keuntungan setelah dikurangi modal bahan dan seluruh biaya operasional rutin",
            "Pinjaman modal usaha yang belum terpakai",
          ],
          correctIndex: 2,
          explanation: "Laba bersih baru didapat setelah HPP dan semua biaya operasional (listrik, sewa, kemasan, dll) dikurangkan.",
        },
        {
          question: "Langkah paling aman memperlakukan keuangan pribadi dan usaha sejak hari pertama adalah?",
          options: [
            "Menyatukan semua uang dalam satu dompet agar praktis",
            "Memisahkan rekening atau dompet khusus uang usaha dari uang rumah tangga",
            "Menghitung uang hanya saat akhir tahun",
            "Mengabaikan pengeluaran kecil di bawah Rp 10.000",
          ],
          correctIndex: 1,
          explanation: "Memisahkan uang usaha sejak awal mencegah modal kerja ikut terpakai untuk kebutuhan pribadi.",
        },
      ],
    },
    // Quiz 2
    {
      lessonId: "mulai-menemukan-ide-usaha",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Sumber ide usaha yang paling berpeluang menghasilkan penjualan berulang berasal dari?",
          options: [
            "Produk viral yang belum jelas pembelinya di sekitar",
            "Masalah atau kebutuhan nyata yang sering dialami orang sekitar",
            "Peralatan termahal yang ingin dibeli",
            "Meniru semua produk pesaing tanpa perubahan",
          ],
          correctIndex: 1,
          explanation: "Usaha yang menjawab kebutuhan harian sekitar lebih mudah mendapat pembeli pertama dan pembelian berulang.",
        },
        {
          question: "Jika Anda menjalankan usaha sebagai sampingan dengan waktu terbatas, strategi paling aman adalah?",
          options: [
            "Menyewa ruko besar sejak minggu pertama",
            "Membuat 20 variasi menu sekaligus setiap hari",
            "Menggunakan sistem pre-order dengan 1–3 produk andalan dulu",
            "Menyetok bahan segar sebanyak mungkin",
          ],
          correctIndex: 2,
          explanation: "Sistem pre-order dan fokus pada sedikit produk andalan menekan risiko bahan sisa dan menyesuaikan waktu luang.",
        },
        {
          question: "Mengapa penting menyaring ide usaha berdasarkan keahlian saat ini?",
          options: [
            "Supaya tidak perlu memasarkan produk",
            "Agar eksekusi cepat dan tidak menanggung biaya coba-coba yang terlalu mahal",
            "Agar harga jual bisa dua kali lipat pesaing",
            "Supaya modal alat boleh 100% dari utang",
          ],
          correctIndex: 1,
          explanation: "Memulai dari keahlian yang sudah dikuasai mempercepat produksi dengan kualitas terjaga dan risiko gagal lebih rendah.",
        },
        {
          question: "Berapa jumlah produk fokus yang disarankan saat baru menguji ide usaha?",
          options: [
            "Minimal 25 produk agar lengkap",
            "1 sampai 3 produk andalan yang paling dibutuhkan",
            "Harus 10 kategori berbeda",
            "Tidak perlu produk yang pasti, sesuaikan tiap hari",
          ],
          correctIndex: 1,
          explanation: "Fokus pada 1–3 produk unggulan memudahkan pengendalian modal, stok, dan kualitas pelayanan awal.",
        },
      ],
    },
    // Quiz 3
    {
      lessonId: "mulai-analisis-peluang-usaha",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Apa arti dari titik impas (Break-Even Point / BEP) dalam analisis usaha?",
          options: [
            "Total keuntungan bersih setahun penuh",
            "Jumlah penjualan minimal agar usaha tidak untung dan tidak rugi (biaya tertutup)",
            "Harga jual tertinggi yang pernah dibayar pelanggan",
            "Jumlah diskon maksimal yang boleh diberikan",
          ],
          correctIndex: 1,
          explanation: "BEP menunjukkan batas minimal unit atau rupiah penjualan untuk menutup seluruh biaya tetap dan biaya variabel.",
        },
        {
          question: "Jika sewa tempat Rp 1.000.000/bulan dan laba kotor per produk Rp 5.000, berapa minimal produk terjual agar sewa tertutup?",
          options: ["100 unit/bulan", "150 unit/bulan", "200 unit/bulan", "500 unit/bulan"],
          correctIndex: 2,
          explanation: "Rp 1.000.000 dibagi laba kotor Rp 5.000/unit = 200 unit per bulan.",
        },
        {
          question: "Jika hasil analisis menunjukkan target BEP melebihi potensi jumlah pembeli di lokasi incaran, apa langkah bijak?",
          options: [
            "Tetap nekat menyewa dengan harapan pembeli datang sendiri",
            "Menurunkan biaya tetap (misal mulai dari rumah/online) atau mencari lokasi lebih tepat",
            "Menghapus catatan biaya sewa dari perhitungan",
            "Menurunkan harga di bawah HPP",
          ],
          correctIndex: 1,
          explanation: "Menyesuaikan skema biaya tetap atau lokasi sebelum membuka usaha mencegah kerugian berkepanjangan.",
        },
        {
          question: "Mengapa kita perlu mengamati alasan pembeli memilih produk kita dibanding pesaing?",
          options: [
            "Untuk menentukan nilai pembeda (keunggulan rasa, kecepatan, harga, atau kemasan)",
            "Agar bisa melarang pesaing berjualan",
            "Supaya tidak perlu menghitung modal awal",
            "Agar nota penjualan bisa dicetak warna-warni",
          ],
          correctIndex: 0,
          explanation: "Mengetahui pembeda yang jelas membuat calon pembeli punya alasan kuat memilih usaha Anda.",
        },
      ],
    },
    // Quiz 4
    {
      lessonId: "mulai-modal-dan-persiapan",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Kesalahan alokasi modal awal yang paling sering membuat usaha baru cepat kehabisan napas adalah?",
          options: [
            "Menyisihkan 20% dana cadangan",
            "Menghabiskan hampir seluruh modal untuk alat & dekorasi mahal tanpa sisa dana putar",
            "Memisahkan rekening pribadi dan toko",
            "Membeli bahan baku untuk produksi gelombang pertama",
          ],
          correctIndex: 1,
          explanation: "Tanpa menyisakan modal kerja dan dana cadangan, toko akan kesulitan belanja stok ulang saat penjualan awal masih pelan.",
        },
        {
          question: "Apa fungsi utama dana cadangan (20%) saat menyiapkan modal usaha baru?",
          options: [
            "Untuk belanja keperluan pribadi pemilik",
            "Sebagai penyangga biaya operasional saat penjualan minggu-minggu awal belum ramai",
            "Untuk membagikan produk gratis ke semua orang",
            "Untuk menaikkan harga jual produk",
          ],
          correctIndex: 1,
          explanation: "Dana cadangan menjaga usaha tetap beroperasi stabil selama fase adaptasi awal pasar.",
        },
        {
          question: "Manakah yang termasuk modal alat kerja, bukan bahan habis pakai?",
          options: [
            "Tepung terigu dan minyak goreng",
            "Kotak kemasan sekali pakai dan stiker label",
            "Kompor, timbangan digital, dan alat sealer",
            "Gula pasir untuk adonan harian",
          ],
          correctIndex: 2,
          explanation: "Alat kerja adalah peralatan investasi yang dipakai berulang kali, sedangkan tepung dan kemasan habis tiap penjualan.",
        },
        {
          question: "Mengapa persiapan nota atau bukti transaksi perlu disiapkan sejak awal jualan?",
          options: [
            "Hanya dibutuhkan perusahaan besar berbadan PT",
            "Agar transaksi tercatat rapi, profesional, dan membangun kepercayaan pelanggan",
            "Supaya harga produk boleh tidak jelas",
            "Untuk menggantikan fungsi kalkulator HPP",
          ],
          correctIndex: 1,
          explanation: "Nota rapi memberi bukti pembayaran jelas dan melatih kebiasaan pembukuan tertib sejak hari pertama.",
        },
      ],
    },
    // Quiz 5
    {
      lessonId: "mulai-menghitung-hpp",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Komponen biaya manakah yang sering terlupa padahal wajib masuk perhitungan HPP satuan?",
          options: [
            "Kemasan, stiker label, saus pelengkap, dan porsi gas/listrik produksi",
            "Cicilan rumah pribadi pemilik",
            "Biaya liburan keluarga",
            "Uang tabungan anak",
          ],
          correctIndex: 0,
          explanation: "Kemasan dan energi produksi ikut terpakai untuk menghasilkan produk sehingga wajib masuk HPP.",
        },
        {
          question: "Total biaya 1 resep kue adalah Rp 120.000 dan menghasilkan 30 pcs layak jual. Berapa HPP per pcs?",
          options: ["Rp 3.000", "Rp 4.000", "Rp 5.000", "Rp 6.000"],
          correctIndex: 1,
          explanation: "HPP per pcs = Rp 120.000 dibagi 30 pcs layak jual = Rp 4.000 per pcs.",
        },
        {
          question: "Jika dari 1 adonan 25 pcs terdapat 1 pcs gagal/rusak, pembagi terbaik saat menghitung HPP adalah?",
          options: [
            "Dibagi 24 pcs layak jual agar biaya produk gagal tertanggung wajar",
            "Dibagi 30 pcs supaya terlihat murah",
            "Tidak usah dibagi",
            "Dikalikan dua kali lipat",
          ],
          correctIndex: 0,
          explanation: "Membagi total biaya dengan jumlah unit yang benar-benar bisa dijual memastikan risiko susut tidak memakan laba.",
        },
        {
          question: "Apa akibatnya jika pelaku usaha menjual produk di bawah nilai HPP aslinya?",
          options: [
            "Semakin laris, semakin cepat kaya",
            "Semakin banyak terjual justru modal kerja semakin cepat habis (rugi tiap unit)",
            "HPP otomatis ikut turun mengikuti harga jual",
            "Pelanggan pasti membayar lebih mahal nanti",
          ],
          correctIndex: 1,
          explanation: "Harga di bawah HPP berarti setiap penjualan menimbulkan kerugian riil per satuan.",
        },
      ],
    },
    // Quiz 6
    {
      lessonId: "mulai-menentukan-harga-jual",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Apa bahayanya menentukan harga jual hanya karena ikut membanting harga pesaing tanpa menghitung HPP?",
          options: [
            "Pelanggan menjadi tidak mau bayar tunai",
            "Bisa mengalami kerugian tersembunyi karena harga tidak menutup biaya produksi dan operasional",
            "Nota penjualan tidak dapat dicetak",
            "Stok barang menjadi bertambah sendiri",
          ],
          correctIndex: 1,
          explanation: "Perang harga tanpa memahami HPP berisiko membuat usaha rugi atau kehabisan modal kerja.",
        },
        {
          question: "Jika HPP produk Rp 10.000 dan Anda menginginkan laba kotor Rp 5.000/unit, berapa harga jualnya?",
          options: ["Rp 12.500", "Rp 14.000", "Rp 15.000", "Rp 20.000"],
          correctIndex: 2,
          explanation: "Harga jual = HPP (Rp 10.000) + laba kotor yang ditargetkan (Rp 5.000) = Rp 15.000.",
        },
        {
          question: "Mengapa harga di aplikasi pesan-antar atau skema reseller perlu dipertimbangkan terpisah?",
          options: [
            "Karena ada komisi platform atau margin reseller yang harus tetap menyisakan laba bagi Anda",
            "Supaya harga sulit dibaca pelanggan",
            "Karena aplikasi melarang perhitungan HPP",
            "Untuk menghapus biaya kemasan",
          ],
          correctIndex: 0,
          explanation: "Potongan komisi atau diskon reseller akan langsung memangkas laba jika belum diperhitungkan dalam struktur harga.",
        },
        {
          question: "Apa keunggulan menawarkan paket isi banyak (bundling) dibanding obral diskon satuan secara terus-menerus?",
          options: [
            "Menurunkan nilai belanja pelanggan",
            "Meningkatkan jumlah barang terjual per transaksi sambil menjaga total margin tetap aman",
            "Menghilangkan kewajiban mencatat kas",
            "Membuat HPP per unit naik tajam",
          ],
          correctIndex: 1,
          explanation: "Bundling menaikkan nilai order rata-rata dan tetap menyisakan laba sehat.",
        },
      ],
    },
    // Quiz 7
    {
      lessonId: "mulai-memulai-pemasaran",
      trackId: "mulai-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Siapakah target paling realistis untuk diajak mencoba produk pertama saat usaha baru rilis?",
          options: [
            "Hanya artis ibu kota",
            "Lingkaran terdekat seperti keluarga, rekan kerja, tetangga, dan komunitas sekitar",
            "Pembeli luar negeri saja",
            "Menunggu 1 tahun tanpa promosi apa pun",
          ],
          correctIndex: 1,
          explanation: "Lingkaran terdekat sudah mengenal Anda sehingga tingkat kepercayaan lebih tinggi untuk memberi pembelian awal dan masukan jujur.",
        },
        {
          question: "Informasi wajib dalam pesan promosi awal agar calon pembeli cepat memutuskan membeli adalah?",
          options: [
            "Foto jelas, keunggulan produk, harga transparan, dan cara pesan mudah",
            "Sejarah panjang berdirinya pabrik tepung",
            "Daftar pengeluaran listrik pemilik",
            "Kalimat panjang tanpa mencantumkan harga dan kontak",
          ],
          correctIndex: 0,
          explanation: "Kejelasan produk, harga, dan tombol pesan mengurangi keraguan calon pembeli.",
        },
        {
          question: "Apa manfaat meminta ulasan atau masukan dari 5–10 pembeli pertama?",
          options: [
            "Mengetahui bagian rasa, porsi, atau kemasan yang perlu diperbaiki sebelum promosi lebih luas",
            "Untuk menaikkan HPP secara sepihak",
            "Menghindari pembuatan nota",
            "Agar tidak perlu melayani komplain",
          ],
          correctIndex: 0,
          explanation: "Umpan balik pembeli awal membantu menyempurnakan produk lebih cepat.",
        },
        {
          question: "Mengapa nama toko dan kontak harus tercantum pada kemasan atau nota?",
          options: [
            "Hanya sebagai hiasan tanpa fungsi",
            "Supaya pembeli mudah menghubungi kembali saat ingin memesan ulang atau merekomendasikan ke teman",
            "Agar berat kemasan bertambah",
            "Supaya harga terlihat lebih mahal",
          ],
          correctIndex: 1,
          explanation: "Identitas usaha yang jelas mempermudah pembelian berulang (repeat order).",
        },
      ],
    },

    // ---- JALUR 2 QUIZZES ----
    // Quiz 8
    {
      lessonId: "kembang-fondasi-umkm",
      trackId: "kembangkan-usaha",
      tier: "gratis",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Cara paling efektif agar uang kas usaha tidak bocor terpakai kebutuhan pribadi pemilik adalah?",
          options: [
            "Menetapkan gaji pemilik secara tetap dan memisahkan rekening usaha",
            "Mengambil uang laci kapan pun diperlukan asal ingat jumlahnya",
            "Tidak pernah memeriksa saldo akhir minggu",
            "Menggabungkan uang belanja dapur dan modal toko",
          ],
          correctIndex: 0,
          explanation: "Menetapkan gaji tetap bagi pemilik mendisiplinkan arus kas tanpa mencampur uang pribadi dan usaha.",
        },
        {
          question: "Kebiasaan menerbitkan nota pada setiap transaksi sangat membantu dalam hal?",
          options: [
            "Mengurangi kualitas produk",
            "Menghindari salah hitung, menjaga bukti bayar/DP, dan memudahkan rekap harian",
            "Memperbanyak biaya sewa tempat",
            "Menghapus keperluan stok barang",
          ],
          correctIndex: 1,
          explanation: "Nota menjadi bukti transaksi resmi antara penjual dan pembeli serta memudahkan pengecekan pembukuan.",
        },
        {
          question: "Kapan sebaiknya pelaku UMKM melakukan evaluasi catatan mingguan singkat?",
          options: [
            "Hanya jika toko hampir bangkrut",
            "Secara rutin seminggu sekali untuk meninjau omzet, biaya, stok, dan tagihan",
            "Setiap 5 tahun sekali",
            "Tidak perlu jika toko terlihat ramai",
          ],
          correctIndex: 1,
          explanation: "Evaluasi rutin mingguan mendeteksi masalah kecil lebih dini sebelum membengkak.",
        },
        {
          question: "Mengapa usaha yang ramai pembeli tetap bisa mengalami kebocoran kas?",
          options: [
            "Karena pengeluaran kecil tak tercatat dan pengambilan pribadi sering tidak disadari",
            "Karena terlalu banyak pembeli membayar tunai",
            "Karena memiliki rekening terpisah",
            "Karena mencatat semua nota penjualan",
          ],
          correctIndex: 0,
          explanation: "Pengeluaran kecil berulang tanpa pencatatan menggerus kas tanpa terlihat.",
        },
      ],
    },
    // Quiz 9
    {
      lessonId: "kembang-pengelolaan-keuangan",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Apa perbedaan utama antara omzet penjualan dengan arus kas (cashflow) masuk?",
          options: [
            "Tidak ada perbedaan sama sekali",
            "Omzet mencakup penjualan tempo yang belum cair, sedangkan arus kas masuk hanya mencatat uang yang benar-benar diterima",
            "Arus kas selalu lebih besar dari harga jual",
            "Omzet hanya menghitung pembayaran QRIS",
          ],
          correctIndex: 1,
          explanation: "Penjualan tempo baru menjadi uang tunai siap pakai setelah pelanggan melunasi tagihannya.",
        },
        {
          question: "Mengapa toko yang terlihat untung bisa kehabisan uang tunai untuk kulakan stok?",
          options: [
            "Terlalu banyak piutang belum dibayar pelanggan atau uang menumpuk di barang yang tidak laku",
            "Karena seluruh pembeli membayar tunai di muka",
            "Karena toko selalu mencatat pemasukan di Buku Kas",
            "Karena margin produk sangat tinggi",
          ],
          correctIndex: 0,
          explanation: "Piutang macet dan stok berlebih membekukan uang tunai usaha.",
        },
        {
          question: "Bagaimana menjaga posisi arus kas tetap aman saat berhadapan dengan pelanggan tempo dan pemasok?",
          options: [
            "Membiarkan tempo pelanggan tak terbatas waktunya",
            "Memastikan pelunasan piutang lebih cepat atau memakai DP sebelum jatuh tempo bayar pemasok",
            "Tidak pernah mencatat tanggal jatuh tempo",
            "Menggunakan dana pajak untuk belanja pribadi",
          ],
          correctIndex: 1,
          explanation: "Menyamakan ritme uang masuk lebih cepat dari uang keluar mencegah defisit kas.",
        },
        {
          question: "Tujuan mencatat metode bayar (Tunai, Transfer, QRIS) di Buku Kas Harian adalah?",
          options: [
            "Supaya saldo fisik laci dan saldo bank mudah dicocokkan saat tutup toko",
            "Agar pelanggan tidak bisa membayar lewat transfer",
            "Menghilangkan biaya kemasan",
            "Mengganti nama produk",
          ],
          correctIndex: 0,
          explanation: "Pemisahan metode bayar mempercepat rekonsiliasi uang tunai di laci dan mutasi rekening.",
        },
      ],
    },
    // Quiz 10
    {
      lessonId: "kembang-hpp-dan-harga-jual",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Kapan pelaku UMKM wajib menghitung ulang HPP produknya?",
          options: [
            "Tidak perlu selama harga bahan naik di bawah 50%",
            "Secara berkala tiap beberapa bulan atau segera saat harga bahan utama pemasok naik signifikan (>5%)",
            "Hanya saat mengganti logo toko",
            "Setelah menutup toko",
          ],
          correctIndex: 1,
          explanation: "Audit HPP berkala melindungi margin usaha dari kenaikan harga bahan yang bertahap.",
        },
        {
          question: "Jika harga jual menu utama sulit dinaikkan langsung karena persaingan, strategi alternatif yang efektif menjaga laba adalah?",
          options: [
            "Menjual lebih murah lagi tanpa batas",
            "Membuat paket bundling dengan produk pelengkap ber-margin sehat seperti minuman",
            "Mengurangi jumlah produk yang dijual tanpa memberitahu nota",
            "Menghapus pencatatan biaya kemasan",
          ],
          correctIndex: 1,
          explanation: "Bundling meningkatkan omzet per pelanggan serta mengangkat rata-rata laba kotor per transaksi.",
        },
        {
          question: "Apa langkah cepat menekan biaya bahan baku tanpa menurunkan kualitas rasa?",
          options: [
            "Membeli bahan yang kedaluwarsa",
            "Menjajaki pembelian grosir lebih efisien untuk bahan inti atau menekan sisa bahan terbuang",
            "Mengurangi pelayanan ke pembeli",
            "Menghapus nota penjualan",
          ],
          correctIndex: 1,
          explanation: "Efisiensi pembelian bahan inti dan pengurangan limbah dapur menjaga kualitas sekaligus memperbaiki margin.",
        },
        {
          question: "Saat harga bahan naik Rp 1.500/unit namun tidak dievaluasi, dampak setelah menjual 500 unit adalah?",
          options: [
            "Tidak berpengaruh apa-apa",
            "Keuntungan usaha diam-diam berkurang Rp 750.000",
            "Stok barang bertambah 500 unit",
            "Laba otomatis naik Rp 750.000",
          ],
          correctIndex: 1,
          explanation: "Selisih kecil Rp 1.500 x 500 unit menghasilkan penurunan laba signifikan sebesar Rp 750.000.",
        },
      ],
    },
    // Quiz 11
    {
      lessonId: "kembang-pengelolaan-stok",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Apa arti prinsip FIFO dalam pengelolaan stok bahan atau barang dagangan?",
          options: [
            "Barang termahal dijual paling akhir",
            "Barang yang masuk lebih dulu dikeluarkan atau dijual lebih dulu",
            "Semua barang dicampur tanpa tanggal masuk",
            "Menjual hanya saat stok hampir habis semua",
          ],
          correctIndex: 1,
          explanation: "FIFO (First In, First Out) mencegah barang lama mengendap terlalu lama hingga rusak atau kedaluwarsa.",
        },
        {
          question: "Mengapa penentuan batas Stok Minimum penting di Manajemen Stok?",
          options: [
            "Supaya gudang selalu penuh sesak",
            "Memberi peringatan pesan ulang sebelum produk terlaris benar-benar habis saat menunggu pengiriman pemasok",
            "Agar harga jual turun",
            "Supaya tidak perlu menghitung barang masuk",
          ],
          correctIndex: 1,
          explanation: "Stok minimum memberi waktu jeda aman untuk memesan ulang barang sebelum rak kosong.",
        },
        {
          question: "Dalam prinsip stok 80/20, alokasi modal belanja terbesar sebaiknya diarahkan ke?",
          options: [
            "Barang musiman yang hanya laku 1 pcs per bulan",
            "20% jenis produk unggulan yang menyumbang mayoritas (80%) penjualan harian",
            "Semua barang dalam jumlah sama rata meskipun jarang laku",
            "Kemasan ukuran tidak terpakai",
          ],
          correctIndex: 1,
          explanation: "Memfokuskan kas pada produk cepat berputar mencegah uang membeku di barang lambat laku.",
        },
        {
          question: "Bagaimana cara mengurangi barang mengendap lama di gudang agar segera berubah menjadi uang kas?",
          options: [
            "Membiarkannya menumpuk hingga tahun depan",
            "Menjadikannya paket bundling atau promo khusus untuk mempercepat perputaran",
            "Membeli lebih banyak barang yang sama",
            "Menghapus catatan pembeliannya",
          ],
          correctIndex: 1,
          explanation: "Promo terukur atau bundling mencairkan kembali barang mengendap menjadi kas produktif.",
        },
      ],
    },
    // Quiz 12
    {
      lessonId: "kembang-strategi-penjualan",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Strategi menaikkan omzet yang paling hemat biaya dibanding mencari pelanggan baru terus-menerus adalah?",
          options: [
            "Menaikkan nilai belanja per transaksi dan mendorong repeat order pelanggan lama",
            "Mengganti nama toko setiap minggu",
            "Menjual seluruh stok tanpa nota",
            "Menghentikan layanan tanya jawab pembeli",
          ],
          correctIndex: 0,
          explanation: "Pelanggan yang sudah pernah membeli jauh lebih murah dan mudah diajak membeli kembali.",
        },
        {
          question: "Contoh penerapan upsell yang tepat saat pelanggan ingin membeli kopi Rp 12.000 adalah?",
          options: [
            "Menolak melayani pembelian satu gelas",
            "Menawarkan ukuran besar atau paket + camilan seharga Rp 18.000 dengan harga lebih hemat",
            "Menghapus harga dari daftar menu",
            "Mengurangi ukuran gelas secara diam-diam",
          ],
          correctIndex: 1,
          explanation: "Upsell/cross-sell menawarkan nilai tambah nyata kepada pelanggan sekaligus menaikkan nominal nota.",
        },
        {
          question: "Bagaimana memanfaatkan data riwayat nota penjualan untuk meningkatkan loyalitas?",
          options: [
            "Membagikan nomor telepon pelanggan ke pihak luar",
            "Menghubungi pelanggan lama secara sopan ketika stok produk favoritnya kembali tersedia atau ada promo khusus",
            "Menghapus semua riwayat nota setelah transaksi selesai",
            "Mengubah total tagihan nota lama tanpa konfirmasi",
          ],
          correctIndex: 1,
          explanation: "Pengingat relevan berdasarkan riwayat pembelian membangun kedekatan dan memicu pembelian ulang.",
        },
        {
          question: "Jika rata-rata belanja naik dari Rp 25.000 menjadi Rp 35.000 untuk 100 transaksi/bulan, tambahan omzetnya adalah?",
          options: ["Rp 500.000", "Rp 1.000.000", "Rp 1.500.000", "Rp 3.500.000"],
          correctIndex: 1,
          explanation: "Selisih Rp 10.000 x 100 transaksi = tambahan omzet Rp 1.000.000 per bulan.",
        },
      ],
    },
    // Quiz 13
    {
      lessonId: "kembang-pemasaran-digital",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Keuntungan utama memiliki Katalog Digital yang terhubung dengan WhatsApp dibanding kirim foto satu per satu di chat?",
          options: [
            "Pelanggan dapat langsung melihat daftar produk, harga, dan stok terbaru lalu order cepat dalam sekali klik",
            "Mengharuskan pelanggan datang ke toko fisik dulu",
            "Membatasi jumlah produk maksimal hanya 1 barang",
            "Menghapus informasi harga produk",
          ],
          correctIndex: 0,
          explanation: "Katalog digital memangkas waktu tanya jawab dan membuat proses order jauh lebih praktis dan profesional.",
        },
        {
          question: "Elemen visual paling penting agar foto produk di Katalog Digital terlihat meyakinkan?",
          options: [
            "Foto buram dan gelap agar misterius",
            "Pencahayaan terang, produk fokus jelas, serta keterangan satuan/harga yang akurat",
            "Menampilkan foto produk toko lain",
            "Menghilangkan deskripsi produk sama sekali",
          ],
          correctIndex: 1,
          explanation: "Foto jujur dengan cahaya baik dan harga jelas langsung meningkatkan kepercayaan calon pembeli online.",
        },
        {
          question: "Bagaimana cara cerdas menghubungkan pembeli toko fisik agar ikut melihat katalog online Anda?",
          options: [
            "Menempelkan QR Code Katalog Digital di meja kasir atau menyisipkan kartu tautan di paket",
            "Melarang pembeli menggunakan ponsel di toko",
            "Menyembunyikan link katalog agar eksklusif",
            "Hanya melayani pesan lewat surat pos",
          ],
          correctIndex: 0,
          explanation: "QR Code memudahkan pelanggan fisik menyimpan etalase toko Anda untuk order ulang dari rumah.",
        },
        {
          question: "Mengapa status ketersediaan stok di katalog harus diperbarui ketika barang sedang habis?",
          options: [
            "Agar pelanggan tidak kecewa memesan barang yang ternyata kosong",
            "Supaya semua barang terlihat habis",
            "Agar harga otomatis berlipat ganda",
            "Karena katalog tidak boleh memuat gambar",
          ],
          correctIndex: 0,
          explanation: "Informasi stok yang jujur menjaga reputasi dan kecepatan pelayanan toko Anda.",
        },
      ],
    },
    // Quiz 14
    {
      lessonId: "kembang-pengembangan-usaha",
      trackId: "kembangkan-usaha",
      tier: "pro",
      isPublished: true,
      passingScore: BATAS_LULUS_KUIS,
      questions: [
        {
          question: "Manakah indikator paling sehat bahwa usaha sudah siap melakukan ekspansi atau menambah alat produksi?",
          options: [
            "Sekadar ikut-ikutan pesaing yang membuka cabang",
            "Laba bersih & arus kas positif konsisten beberapa bulan serta permintaan mulai melebihi kapasitas saat ini",
            "Omzet sedang turun drastis dan stok menumpuk",
            "Belum pernah mencatat Buku Kas sama sekali",
          ],
          correctIndex: 1,
          explanation: "Ekspansi aman dilakukan saat model usaha utama sudah terbukti untung konsisten dan kapasitas penuh.",
        },
        {
          question: "Mengapa SOP tertulis (takaran resep, alur stok, standar pelayanan) penting sebelum merekrut karyawan baru?",
          options: [
            "Agar kualitas produk dan layanan tetap konsisten meski tidak dikerjakan langsung oleh pemilik",
            "Untuk memperlambat proses produksi",
            "Supaya harga bahan baku menjadi rahasia pemilik saja",
            "Agar tidak perlu membuat laporan keuangan",
          ],
          correctIndex: 0,
          explanation: "Standarisasi tertulis memudahkan pelatihan tim baru sekaligus menjaga standar rasa dan layanan.",
        },
        {
          question: "Bagaimana cara paling aman membiayai pembukaan titik jual kedua bagi UMKM?",
          options: [
            "Membuka 5 cabang sekaligus memakai pinjaman berbunga tinggi tanpa cadangan",
            "Bertahap memakai sebagian laba ditahan setelah menyiapkan dana cadangan operasional minimal 3 bulan",
            "Menghabiskan seluruh modal kerja cabang utama",
            "Berhenti mencatat pengeluaran di cabang pertama",
          ],
          correctIndex: 1,
          explanation: "Ekspansi bertahap dengan penyangga dana cadangan melindungi usaha utama dari risiko gagal arus kas.",
        },
        {
          question: "Dalam Laporan Keuangan, data terpenting sebelum menambah biaya tetap (sewa tempat/gaji baru) adalah?",
          options: [
            "Memastikan margin kontribusi dan arus kas bulanan mampu menanggung tambahan biaya tetap serta tetap menyisakan laba",
            "Jumlah pengikut media sosial saja",
            "Warna cat dinding toko baru",
            "Jumlah nota yang dibatalkan",
          ],
          correctIndex: 0,
          explanation: "Setiap tambahan biaya tetap harus diuji dengan kemampuan laba kotor dan arus kas agar usaha tidak terbebani.",
        },
      ],
    },
  ],
  badges: [
    {
      id: "badge-perintis-fondasi",
      title: "Perintis Usaha Siap",
      description: "Menyelesaikan Modul 1 (Fondasi, Ide & Persiapan Modal) jalur Mulai Usaha.",
      iconKey: "compass",
      trackId: "mulai-usaha",
      moduleId: "modul-mulai-fondasi",
      requiredLessonIds: MULAI_LESSON_IDS.slice(0, 4),
      isActive: true,
    },
    {
      id: "badge-lulus-mulai-usaha",
      title: "Lulus Jalur Mulai Usaha",
      description: "Menuntaskan seluruh 7 materi dan kuis Jalur Mulai Usaha CuanKit Academy.",
      iconKey: "award",
      trackId: "mulai-usaha",
      moduleId: "",
      requiredLessonIds: MULAI_LESSON_IDS,
      isActive: true,
    },
    {
      id: "badge-pengelola-rapi",
      title: "Pengelola Kas & Stok",
      description: "Menyelesaikan Modul 3 pengelolaan UMKM, Buku Kas, HPP lanjutan, dan Stok.",
      iconKey: "shield",
      trackId: "kembangkan-usaha",
      moduleId: "modul-kembang-operasional",
      requiredLessonIds: KEMBANG_LESSON_IDS.slice(0, 4),
      isActive: true,
    },
    {
      id: "badge-umkm-naik-kelas",
      title: "UMKM Naik Kelas",
      description: "Menuntaskan seluruh 7 materi dan kuis Jalur Kembangkan Usaha CuanKit Academy.",
      iconKey: "trophy",
      trackId: "kembangkan-usaha",
      moduleId: "",
      requiredLessonIds: KEMBANG_LESSON_IDS,
      isActive: true,
    },
  ],
};
