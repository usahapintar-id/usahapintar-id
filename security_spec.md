# Security Specification — CuanKit.id Firestore (Prioritas 2)

## 1. Data Invariants

1. **Isolasi Kepemilikan Mutlak (Zero-Trust Multi-Tenancy)**:
   - Dokumen `users/{userId}` hanya boleh dibaca (`get`) dan diperbarui (`update`) oleh pemilik akun (`request.auth.uid == userId`) atau admin terverifikasi (`isAdmin()`). `list` pada `users` hanya diizinkan untuk `isAdmin()` guna pencarian aktivasi manual, dan `delete` dilarang mutlak. `photoURL` hanya menerima string kosong atau URL `https://` maksimal 500 karakter.
   - Dokumen `admins/{adminUid}` hanya boleh dibuat/diubah/dibaca daftarnya oleh admin terverifikasi (`isAdmin()`); pengguna hanya bisa mengecek dokumen miliknya sendiri (`isOwner(adminUid)`).
   - Dokumen `subscriptionLogs/{logId}` hanya dapat dibuat (`create`) secara atomik bersama pembaruan `users/{targetUid}` oleh admin (`isAdmin()`), bersifat immutable (`update`/`delete` dilarang), dan hanya dapat dibaca admin atau pemilik akun target.
   - Dokumen `invoices/{invoiceId}` hanya boleh dibaca (`get`, `list`), dibuat (`create`), diperbarui (`update`), dan dihapus (`delete`) oleh pemiliknya (`ownerId == request.auth.uid`).
   - Dokumen `transactions/{transactionId}` (Buku Kas Harian) hanya boleh diakses, dibuat, diubah, dan dihapus oleh pemiliknya (`ownerId == request.auth.uid`) dengan validasi `amount > 0`, format tanggal `YYYY-MM-DD`, kategori dibatasi 1..50 karakter, serta `createdAt`/`updatedAt` berbasis `request.time`.
   - Dokumen `inventory/{itemId}` dan `stockLogs/{logId}` hanya boleh diakses pemilik (`ownerId == request.auth.uid`), dengan jaminan atomik `existsAfter`/`getAfter` agar setiap pembuatan riwayat mutasi stok selalu cocok dengan `inventory.stock` sesudah perubahan.
   - Dokumen `debts/{debtId}` dan `debtPayments/{paymentId}` terisolasi per pemilik (`ownerId == request.auth.uid`), mengunci `debts` saat berstatus terminal `lunas`, dan mewajibkan setiap cicilan pada `debtPayments` menaikkan `debts.paidAmount` secara atomik dengan sisa tagihan konsisten.
   - Dokumen `productionRecipes/{recipeId}` (Kalkulator Skala Produksi) terisolasi per pemilik (`ownerId == request.auth.uid`), membatasi array `ingredients` pada `1..40` item tervalidasi, serta mewajibkan `baseYield > 0` dan `extraCost >= 0`.
   - Dokumen `catalogStores/{slug}` dan `catalogProducts/{productId}` mengizinkan pembacaan publik (`get` untuk toko aktif, `get`/`list` untuk produk dengan `isPublished == true`) bagi halaman tautan/QR katalog pelanggan tanpa login, sementara seluruh operasi tulis (`create`, `update`, `delete`) dan pembacaan draft hanya diizinkan bagi pemilik terverifikasi dan `create` produk memverifikasi kepemilikan toko induk via `get()`.
2. **Keamanan Paket, Masa Berlaku, & Kuota (Anti-Privilege Escalation)**:
   - Pembuatan profil baru `users/{userId}` wajib memiliki `plan == 'gratis'`, `subscriptionStatus == 'none'`, `subscriptionStartAt == null`, `subscriptionEndAt == null`, dan `invoiceCountThisMonth == 0`.
   - Pengguna biasa tidak boleh mengubah field `plan`, `subscriptionStatus`, `subscriptionStartAt`, `subscriptionEndAt`, `uid`, `email`, atau `createdAt` miliknya sendiri. Hanya `isAdmin()` yang dapat mengaktifkan atau menonaktifkan paket Pro melalui aksi `isAdminUpdateSubscriptionAction()`.
   - Pemeriksaan hak Pro di `firestore.rules` (`isEffectivePro()`) memastikan `plan == 'premium'`, `subscriptionStatus == 'active'`, dan `subscriptionEndAt > request.time`. Jika masa berlaku berakhir, pengguna otomatis kembali ke batas paket Gratis (`15` nota/bulan).
   - Kenaikan kuota nota bulanan (`invoiceCountThisMonth`) harus dilakukan secara berurutan (+1 pada bulan yang sama, atau reset ke 1 jika `invoiceMonthKey` berubah ke bulan baru), dan untuk pengguna `gratis` atau Pro kedaluwarsa dibatasi maksimal `15` nota per bulan.
   - Pembuatan dokumen `invoices/{invoiceId}` wajib dilakukan dalam satu transaksi/batch atomik bersama pembaruan kuota pada `users/{ownerId}` (`getAfter`).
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
9. **D09 — Bypass Kuota Gratis (Create Nota Tanpa Update Kuota Batch)**: Membuat `/invoices/{id}` langsung tanpa memperbarui `invoiceMonthKey` / `invoiceCountThisMonth` pada `/users/{uid}` secara atomik, atau melewati batas `15` nota pada paket `gratis`. Harus ditolak oleh `getAfter` & quota gate.
10. **D10 — Reset Kuota Bulanan di Bulan yang Sama**: `update` `/users/{uid}` mengubah `invoiceCountThisMonth` dari `15` menjadi `0` tanpa mengganti `invoiceMonthKey`. Harus ditolak.
11. **D11 — Edit Nota Setelah Status Terminal (`batal`)**: `update` `/invoices/{id}` yang sudah memiliki `recordStatus == "batal"` untuk mengubah kembali `recordStatus` ke `"aktif"` atau mengubah `totalAmount`. Harus ditolak oleh terminal state lock.
12. **D12 — Query List Nota Tanpa Filter Pemilik**: User B mencoba `list` `/invoices` milik User A (tanpa filter `where("ownerId", "==", userB)`). Harus ditolak oleh `allow list: if isSignedIn() && existing().ownerId == request.auth.uid`.
