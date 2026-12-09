/**
 * Test suite spesifikasi keamanan Firestore Rules (Dirty Dozen Payloads D01-D12).
 * Dirancang untuk dijalankan dengan @firebase/rules-unit-testing bila emulator tersedia,
 * serta memvalidasi kontrak skema aturan keamanan CuanKit.id.
 */

export interface SecurityTestCase {
  id: string;
  title: string;
  collection:
    | "users"
    | "invoices"
    | "academyLessonContents"
    | "academyQuizzes"
    | "academyQuizStates"
    | "academyUserProgress"
    | "academyCertificates"
    | "academyTracks"
    | "businesses"
    | "businessProducts"
    | "transactions"
    | "inventory"
    | "stockLogs"
    | "debts"
    | "debtPayments"
    | "productionRecipes"
    | "catalogStores"
    | "catalogProducts"
    | "migrationLogs";
  operation: "create" | "update" | "get" | "list" | "delete";
  expected: "PERMISSION_DENIED" | "ALLOW";
  payload?: Record<string, unknown>;
  reason: string;
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: "D01",
    title: "Self-upgrade plan menjadi premium pada registrasi user",
    collection: "users",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      uid: "user-a",
      displayName: "Budi",
      email: "budi@example.com",
      photoURL: "https://lh3.googleusercontent.com/a/example",
      businessName: "Warung Budi",
      businessPhone: "",
      businessAddress: "",
      businessLogoData: "",
      plan: "premium",
      invoiceMonthKey: "2026-11",
      invoiceCountThisMonth: 0,
    },
    reason: "Registrasi wajib plan == 'gratis' dan update plan dilarang untuk klien.",
  },
  {
    id: "D01B",
    title: "Self-upgrade plan menjadi premium saat update profil user",
    collection: "users",
    operation: "update",
    expected: "PERMISSION_DENIED",
    payload: {
      plan: "premium",
    },
    reason: "Ditolak oleh incoming().plan == existing().plan serta allowlist affectedKeys().",
  },
  {
    id: "D01C",
    title: "Pengguna biasa mengubah subscriptionStatus/subscriptionEndAt miliknya",
    collection: "users",
    operation: "update",
    expected: "PERMISSION_DENIED",
    payload: {
      subscriptionStatus: "active",
    },
    reason: "Field langganan hanya boleh diubah oleh isAdmin() via isAdminUpdateSubscriptionAction().",
  },
  {
    id: "D02",
    title: "Shadow / ghost field injection (isAdmin / bypassQuota)",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-a",
      isAdmin: true,
    },
    reason: "Ditolak oleh data.keys().hasOnly([...]).",
  },
  {
    id: "D03",
    title: "Document ID poisoning (> 128 karakter atau karakter ilegal)",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh isValidId(invoiceId).",
  },
  {
    id: "D04",
    title: "Identity spoofing ownerId milik pengguna lain",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-b",
    },
    reason: "Ditolak oleh data.ownerId == request.auth.uid.",
  },
  {
    id: "D05",
    title: "Client timestamp spoofing pada createdAt",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh incoming().createdAt == request.time.",
  },
  {
    id: "D06",
    title: "Penulisan dari akun email_verified == false",
    collection: "users",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh isVerifiedUser() (request.auth.token.email_verified == true).",
  },
  {
    id: "D07",
    title: "Blanket list koleksi users untuk mencuri PII",
    collection: "users",
    operation: "list",
    expected: "PERMISSION_DENIED",
    reason: "allow list dilarang sepenuhnya pada koleksi users.",
  },
  {
    id: "D08",
    title: "Array items kosong (0) atau melebihi batas (> 25) atau tipe tidak valid",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh items.size() >= 1 && items.size() <= 25 && isValidInvoiceItem(items[0]).",
  },
  {
    id: "D09",
    title: "Akun Gratis atau Pro kedaluwarsa mencoba menyimpan nota ke /invoices",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh isProAccount() pada /invoices serta validasi atomik getAfter() pada /users/{uid}.",
  },
  {
    id: "D10",
    title: "Mereset invoiceCountThisMonth menjadi 0 di bulan yang sama",
    collection: "users",
    operation: "update",
    expected: "PERMISSION_DENIED",
    reason: "Kenaikan penghitung pada invoiceMonthKey yang sama wajib isEffectivePro(existing()) dan existing + 1.",
  },
  {
    id: "D11",
    title: "Mengubah nota yang sudah berstatus terminal 'batal'",
    collection: "invoices",
    operation: "update",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh terminal state lock existing().recordStatus != 'batal'.",
  },
  {
    id: "D12",
    title: "Query list invoices oleh non-Pro atau tanpa filter kepemilikan ownerId == request.auth.uid",
    collection: "invoices",
    operation: "list",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh allow list: if isProAccount() && existing().ownerId == request.auth.uid.",
  },
  {
    id: "A01",
    title: "Pengguna Gratis membaca langsung konten atau kuis materi Pro di Firestore",
    collection: "academyLessonContents",
    operation: "get",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh existing().tier == 'gratis' || isProAccount() pada academyLessonContents dan academyQuizzes.",
  },
  {
    id: "A02",
    title: "Pemalsuan skor kuis 100 meskipun jawaban salah",
    collection: "academyQuizStates",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh matchesAcademyQuizRules() yang memeriksa kesesuaian tiap jawaban dengan academyQuizzes/{lessonId}.",
  },
  {
    id: "A03",
    title: "Mencatat kelulusan materi tanpa record lulus di academyQuizStates",
    collection: "academyUserProgress",
    operation: "update",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh hasPassedQuizInStateAfter(userId, lastPassedLessonId).",
  },
  {
    id: "A04",
    title: "Menerbitkan sertifikat Academy sebelum menyelesaikan seluruh materi modul/jalur",
    collection: "academyCertificates",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh hasCompletedProgramForCert() yang mengecek kelulusan seluruh materi wajib.",
  },
  {
    id: "A05",
    title: "Pengguna biasa membuat atau mengubah jalur/materi/badge CMS Academy",
    collection: "academyTracks",
    operation: "create",
    expected: "PERMISSION_DENIED",
    reason: "Seluruh operasi tulis CMS Academy hanya diizinkan untuk isAdmin().",
  },
  {
    id: "A06",
    title: "Pengguna terautentikasi membaca state kuis miliknya sendiri pada percobaan pertama (dokumen belum ada)",
    collection: "academyQuizStates",
    operation: "get",
    expected: "ALLOW",
    reason: "Diizinkan oleh cabang resource == null && stateId.matches('^' + request.auth.uid + '__[a-zA-Z0-9_\\\\-]+$') pada academyQuizStates.",
  },
  {
    id: "A07",
    title: "Pengguna A membaca state kuis milik Pengguna B (baik belum ada maupun sudah ada)",
    collection: "academyQuizStates",
    operation: "get",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak karena stateId tidak diawali uid Pengguna A dan existing().ownerId != request.auth.uid.",
  },
  {
    id: "A08",
    title: "Pengguna Pro terverifikasi menyimpan hasil kuis materi Pro dan progres belajar dalam satu batch",
    collection: "academyQuizStates",
    operation: "create",
    expected: "ALLOW",
    reason: "Diizinkan bila matchesAcademyQuizRules(incoming()) valid, skor sesuai kunci jawaban, dan tier == 'pro' memenuhi isProAccount().",
  },
  {
    id: "B01",
    title: "Pengguna B mencoba membaca atau mengubah profil usaha milik Pengguna A",
    collection: "businesses",
    operation: "get",
    expected: "PERMISSION_DENIED",
    reason: "Ditolak oleh isVerifiedUser() && existing().ownerId == request.auth.uid pada koleksi /businesses.",
  },
  {
    id: "B02",
    title: "Pengguna B menyisipkan produk ke businessId milik Pengguna A",
    collection: "businessProducts",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-b",
      businessId: "usaha-milik-user-a",
    },
    reason: "Ditolak oleh pengecekan get(/businesses/$(incoming().businessId)).data.ownerId == request.auth.uid.",
  },
  {
    id: "B03",
    title: "Memindahkan businessId produk secara langsung pada update",
    collection: "businessProducts",
    operation: "update",
    expected: "PERMISSION_DENIED",
    reason: "businessId produk bersifat immutable (incoming().businessId == existing().businessId & affectedKeys allowlist).",
  },
  {
    id: "B04",
    title: "Menyetel activeBusinessId pada users/{uid} ke profil usaha milik orang lain",
    collection: "users",
    operation: "update",
    expected: "PERMISSION_DENIED",
    payload: {
      activeBusinessId: "usaha-milik-user-b",
    },
    reason: "Ditolak oleh isValidActiveBusinessSwitch() yang memverifikasi ownerId bisnis target == request.auth.uid.",
  },
  {
    id: "B05",
    title: "Membuat transaksi/nota operasional tanpa field businessId",
    collection: "transactions",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-a",
      type: "masuk",
      amount: 50000,
    },
    reason: "Ditolak oleh aturan 'businessId' in incoming() && isOwnedBusiness(incoming().businessId).",
  },
  {
    id: "B06",
    title: "Membuat dokumen operasional memakai businessId milik akun lain",
    collection: "invoices",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-a",
      businessId: "usaha-milik-user-b",
    },
    reason: "Ditolak oleh isOwnedBusiness() yang memeriksa ownerId dokumen businesses target == request.auth.uid.",
  },
  {
    id: "B07",
    title: "Mengubah businessId transaksi yang sudah terisi ke usaha lain saat update",
    collection: "transactions",
    operation: "update",
    expected: "PERMISSION_DENIED",
    payload: {
      businessId: "usaha-kedua-user-a",
    },
    reason: "Ditolak oleh isUnsetOrSameBusinessId() dan affectedKeys allowlist karena businessId bersifat immutable setelah terisi.",
  },
  {
    id: "B08",
    title: "Backfill businessId pada stockLogs dibatasi hanya field businessId dari log lama kosong",
    collection: "stockLogs",
    operation: "update",
    expected: "PERMISSION_DENIED",
    payload: {
      businessId: "usaha-pertama-user-a",
      stockAfter: 999,
    },
    reason: "Ditolak oleh isBackfillBusinessIdOnly() yang melarang modifikasi field selain businessId atau menimpa businessId yang sudah ada.",
  },
  {
    id: "B09",
    title: "Menambahkan produk katalog lintas businessId yang berbeda dari catalogStores induk",
    collection: "catalogProducts",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-a",
      businessId: "usaha-2",
      storeSlug: "toko-usaha-1",
    },
    reason: "Ditolak oleh validasi kecocokan businessId antara catalogProducts dan catalogStores induk.",
  },
  {
    id: "B10",
    title: "Akun Gratis dengan 2 profil usaha mencoba membuat transaksi Buku Kas Pro",
    collection: "transactions",
    operation: "create",
    expected: "PERMISSION_DENIED",
    payload: {
      ownerId: "user-gratis",
      businessId: "usaha-1",
    },
    reason: "Ditolak oleh isProAccount() yang tetap memblokir koleksi Pro meskipun akun sudah memiliki banyak profil usaha.",
  },
];
