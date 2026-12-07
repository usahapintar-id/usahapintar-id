# Security Specification — CuanKit.id Firestore (Prioritas 2)

## 1. Data Invariants

1. **Isolasi Kepemilikan Mutlak (Zero-Trust Multi-Tenancy)**:
   - Dokumen `users/{userId}` hanya boleh dibaca (`get`) dan diperbarui (`update`) oleh pemilik akun (`request.auth.uid == userId`) atau admin terverifikasi (`isAdmin()`). `list` pada `users` hanya diizinkan untuk `isAdmin()` guna pencarian aktivasi manual, dan `delete` dilarang mutlak. `photoURL` hanya menerima string kosong atau URL `https://` maksimal 500 karakter.
   - Dokumen `admins/{adminUid}` hanya boleh dibuat/diubah/dibaca daftarnya oleh admin terverifikasi (`isAdmin()`); pengguna hanya bisa mengecek dokumen miliknya sendiri (`isOwner(adminUid)`).
   - Dokumen `subscriptionLogs/{logId}` hanya dapat dibuat (`create`) secara atomik bersama pembaruan `users/{targetUid}` oleh admin (`isAdmin()`), bersifat immutable (`update`/`delete` dilarang), dan hanya dapat dibaca admin atau pemilik akun target.
   - Dokumen `invoices/{invoiceId}` (Pro-only penyimpanan & riwayat nota) hanya boleh dibaca (`get`, `list`), dibuat (`create`), diperbarui (`update`), dan dihapus (`delete`) oleh pemiliknya dengan akun CuanKit Pro aktif (`isProAccount()` dan `ownerId == request.auth.uid`).
   - Dokumen `transactions/{transactionId}` (Pro-only Buku Kas Harian) hanya boleh diakses, dibuat, diubah, dan dihapus oleh pemiliknya dengan akun Pro aktif (`isProAccount()` dan `ownerId == request.auth.uid`) dengan validasi `amount > 0`, format tanggal `YYYY-MM-DD`, kategori dibatasi 1..50 karakter, serta `createdAt`/`updatedAt` berbasis `request.time`.
   - Dokumen `inventory/{itemId}` dan `stockLogs/{logId}` (Pro-only Manajemen Stok) hanya boleh diakses pemilik dengan akun Pro aktif (`isProAccount()` dan `ownerId == request.auth.uid`), dengan jaminan atomik `existsAfter`/`getAfter` agar setiap pembuatan riwayat mutasi stok selalu cocok dengan `inventory.stock` sesudah perubahan.
   - Dokumen `debts/{debtId}` dan `debtPayments/{paymentId}` (Pro-only Utang-Piutang) hanya boleh diakses pemilik dengan akun Pro aktif (`isProAccount()` dan `ownerId == request.auth.uid`), mengunci `debts` saat berstatus terminal `lunas`, dan mewajibkan setiap cicilan pada `debtPayments` menaikkan `debts.paidAmount` secara atomik dengan sisa tagihan konsisten.
   - Dokumen `productionRecipes/{recipeId}` (Kalkulator Skala Produksi — Gratis) terisolasi per pemilik (`ownerId == request.auth.uid`), membatasi array `ingredients` pada `1..40` item tervalidasi, serta mewajibkan `baseYield > 0` dan `extraCost >= 0`.
   - Dokumen `catalogStores/{slug}` dan `catalogProducts/{productId}` (Pro-only Katalog Digital) mengizinkan pembacaan publik (`get` untuk toko aktif, `get`/`list` untuk produk dengan `isPublished == true`) bagi halaman tautan/QR katalog pelanggan tanpa login, sementara seluruh operasi pengelolaan (`list` toko, `create`, `update`, `delete`, serta pembacaan draft) mewajibkan `isProAccount()` dan `ownerId == request.auth.uid`, serta `create` produk memverifikasi kepemilikan toko induk via `get()`.
   - Dokumen `businesses/{businessId}` dan `businessProducts/{productId}` terisolasi ketat per pemilik terverifikasi (`isVerifiedUser() && ownerId == request.auth.uid`). Pembuatan dan pembaruan produk wajib merujuk ke `businesses/{businessId}` yang benar-benar ada dan dimiliki oleh pengguna yang sama (`ownerId == request.auth.uid`), `businessId` bersifat immutable, dan perpindahan `users/{uid}.activeBusinessId` memverifikasi kepemilikan `businesses` target.
   - Seluruh 9 koleksi operasional (`invoices`, `transactions`, `inventory`, `stockLogs`, `debts`, `debtPayments`, `productionRecipes`, `catalogStores`, `catalogProducts`) mewajibkan `businessId` milik pengguna pada setiap operasi `create` (`isOwnedBusiness(incoming().businessId)`), menjaga `businessId` tetap immutable setelah terpasang, hanya mengizinkan pengisian satu kali pada data lama tanpa `businessId` (`isBackfillBusinessIdOnly` / `isBackfillBusinessIdWithUpdatedAt`), memastikan konsistensi `businessId` lintas dokumen (`stockLogs` vs `inventory`, `debtPayments` vs `debts`, `catalogProducts` vs `catalogStores`), serta mempertahankan gerbang `isProAccount()` agar akun Gratis multi-usaha tetap tertolak dari fitur Pro.
   - Dokumen `migrationLogs/{logId}` bersifat append-only (`update`/`delete` dilarang) dan hanya dapat dibuat/dibaca oleh pemilik profil usaha target terverifikasi.
2. **Keamanan Paket, Masa Berlaku, & Hak Akses Server (Anti-Privilege Escalation)**:
   - Pembuatan profil baru `users/{userId}` wajib memiliki `plan == 'gratis'`, `subscriptionStatus == 'none'`, `subscriptionStartAt == null`, `subscriptionEndAt == null`, dan `invoiceCountThisMonth == 0`.
   - Pengguna biasa tidak boleh mengubah field `plan`, `subscriptionStatus`, `subscriptionStartAt`, `subscriptionEndAt`, `uid`, `email`, atau `createdAt` miliknya sendiri. Hanya `isAdmin()` yang dapat mengaktifkan atau menonaktifkan paket Pro melalui aksi `isAdminUpdateSubscriptionAction()`.
   - Pemeriksaan hak Pro di `firestore.rules` (`isEffectivePro()` dan `isProAccount()`) memastikan `plan == 'premium'`, `subscriptionStatus == 'active'`, dan `subscriptionEndAt > request.time`. Jika masa berlaku berakhir, akses Pro di server langsung tertolak (`PERMISSION_DENIED`) tanpa menghapus data pengguna yang sudah tersimpan.
   - Penghitung `invoiceCountThisMonth` pada `users/{ownerId}` hanya dapat diperbarui oleh akun Pro aktif (`isEffectivePro(existing())`) secara berurutan (+1 pada bulan yang sama, atau reset ke 1 jika `invoiceMonthKey` berubah ke bulan baru).
   - Pembuatan dokumen `invoices/{invoiceId}` wajib dilakukan oleh akun Pro aktif (`isProAccount()`) dalam satu transaksi/batch atomik bersama pembaruan penghitung pada `users/{ownerId}` (`getAfter`).
3. **Integritas Skema, Anti-Shadow-Field, & Batas Ukuran (Denial of Wallet Guard)**:
   - Setiap ID dokumen (`userId`, `invoiceId`) wajib lolos `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, panjang `1..128`).
   - Semua field string wajib memiliki batas panjang eksplisit (`.size() <= max`), daftar item nota dibatasi `1..25` item dan divalidasi strukturnya.
   - Seluruh timestamp (`createdAt`, `updatedAt`) wajib menggunakan `request.time`.
4. **Action-Based Update & Terminal State Locking**:
   - Dokumen nota dengan `recordStatus == 'batal'` berada dalam status terminal dan tidak dapat diubah lagi.
   - Pembaruan nota dipisahkan berdasarkan aksi yang sah (`edit_detail`, `update_pembayaran`, `batalkan_nota`) dengan daftar `affectedKeys().hasOnly(...)` yang ketat.
5. **Pengguna Terverifikasi untuk Operasi Tulis**:
   - Seluruh operasi `create`, `update`, dan `delete` mewajibkan `request.auth.token.email_verified == true`.

## 2. "Dirty Dozen" Payloads (12 Payload Serangan)

1. **D01 — Self-Upgrade Paket ke Premium**: `create` atau `update` `users/{uid}` dengan `plan: "premium"`. Harus ditolak (`PERMISSION_DENIED`).
2. **D02 — Shadow / Ghost Field Injection**: `create` `invoices/{id}` atau `users/{uid}` menyisipkan field ekstra `isAdmin: true` atau `bypassQuota: true`. Harus ditolak oleh `.keys().hasOnly(...)`.
3. **D03 — ID Poisoning (1.5KB Document ID)**: `create` `/invoices/<1500 karakter>` atau ID berkarakter ilegal `../admin`. Harus ditolak oleh `isValidId()`.
4. **D04 — Identity Spoofing pada Nota**: `create` `invoices/{id}` saat login sebagai `userA` tetapi mengirim `ownerId: "userB"`. Harus ditolak oleh `ownerId == request.auth.uid`.
5. **D05 — Client Timestamp Spoofing**: `create` `invoices/{id}` dengan `createdAt` tanggal palsu di masa lalu/depan (bukan `serverTimestamp()` / `request.time`). Harus ditolak.
6. **D06 — Email Tidak Terverifikasi (`email_verified: false`)**: Aksi tulis dari akun dengan klaim `email_verified == false`. Harus ditolak.
7. **D07 — Blanket List / Scrape PII Users**: Melakukan query `list` pada koleksi `/users` atau `get` pada `/users/{otherUid}`. Harus ditolak.
8. **D08 — Unbounded / Oversized Array Item Nota**: Mengirim `items` dengan `0` elemen atau `26` elemen (melebihi batas `<= 25`), atau elemen pertama bertipe string bukan map. Harus ditolak.
9. **D09 — Akses Koleksi Pro oleh Akun Gratis atau Kedaluwarsa**: Pengguna Gratis atau Pro kedaluwarsa mencoba `create`/`list` `/invoices`, `/transactions`, `/inventory`, `/debts`, atau `/catalogStores`. Harus ditolak oleh `isProAccount()`.
10. **D10 — Reset Penghitung Bulanan di Bulan yang Sama / Non-Pro**: `update` `/users/{uid}` mengubah `invoiceCountThisMonth` secara tidak berurutan atau dilakukan oleh akun non-Pro. Harus ditolak oleh `isIncrementInvoiceQuotaAction()`.
11. **D11 — Edit Nota Setelah Status Terminal (`batal`)**: `update` `/invoices/{id}` yang sudah memiliki `recordStatus == "batal"` untuk mengubah kembali `recordStatus` ke `"aktif"` atau mengubah `totalAmount`. Harus ditolak oleh terminal state lock.
12. **D12 — Query List Nota oleh Non-Pro atau Tanpa Filter Pemilik**: User Gratis atau User B mencoba `list` `/invoices` milik User A. Harus ditolak oleh `allow list: if isProAccount() && existing().ownerId == request.auth.uid`.
