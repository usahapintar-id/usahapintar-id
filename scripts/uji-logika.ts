import { hitungRingkasan, hitungPinjaman, hitungTargetLaba, formatRupiah, angkaNonNegatif } from "../lib/hitung";
import { ringkasanTemplate, databaseUsaha } from "../lib/databaseUsaha";
import { buatStateAwalSimulasi } from "../lib/simulasiAwal";
import { getRekomendasiByJenisUsaha } from "../lib/rekomendasi";
import { ideUsahaList } from "../lib/ideUsaha";
import { getTop3, hitungKecocokan } from "../lib/matchingUsaha";
import { readFileSync, existsSync } from "fs";
import { denganOG } from "../lib/metadata";
import { bacaUsahaSaya, buatEntriUsaha, simpanUsahaSaya, hrefSimulasi, hrefBEP, hrefTarget, hrefHPP } from "../lib/usahaSaya";
import {
  cekAksesFitur,
  evaluasiStatusLangganan,
  HARGA_PREMIUM_BULANAN,
  HARGA_PREMIUM_TAHUNAN,
  hitungStatusKuotaNota,
  sanitasiImageDataUrl,
} from "../lib/paket";
import { hitungJadwalLanggananAdmin } from "../lib/adminLangganan";
import {
  BATAS_LULUS_KUIS,
  bolehAksesMateri,
  buatNomorSertifikat,
  DISCLAIMER_SERTIFIKAT_RESMI,
  evaluasiBadgeTerbuka,
  hitungProgresJalur,
  hitungProgresModul,
  nilaiKuisAcademy,
  sanitasiIdentitasPeserta,
} from "../lib/academy";
import { KURIKULUM_AWAL_CUANKIT } from "../lib/academyCurriculum";
import {
  buatIdUsahaUtamaBawaan,
  pilihUsahaAktifDariDaftar,
  sanitasiBusinessProfileInput,
  type BusinessProfileRecord,
} from "../lib/profilUsaha";
import {
  filterProdukUntukUsaha,
  hitungMarginProduk,
  sanitasiBusinessProductInput,
  type BusinessProductRecord,
} from "../lib/produkUsaha";
import {
  DAFTAR_KESIAPAN_INTEGRASI,
  dariHppKeProdukInput,
  dariProdukKeItemNota,
  dariProdukKeKasMasukInput,
  dariProdukKeKatalogInput,
  dariProdukKeStokInput,
  dariProfilUsahaKeKonteks,
  dariUtangDenganKonteksUsaha,
  rencanakanIntegrasiNota,
  tandaiDokumenDenganUsaha,
} from "../lib/integrasiUsaha";
import {
  KOLEKSI_OPERASIONAL_LAMA,
  evaluasiKesiapanMigrasi,
  periksaDokumenButuhTautanUsaha,
  siapkanRencanaBackfillIdempoten,
} from "../lib/migrasiUsaha";
import { filterKasByUsaha } from "../lib/bukuKas";
import { filterNotaByUsaha } from "../lib/nota";
import { filterStokByUsaha } from "../lib/stok";
import { filterUtangByUsaha } from "../lib/utangPiutang";
import { filterKatalogByUsaha } from "../lib/katalog";
import { filterResepByUsaha } from "../lib/skalaProduksi";
import {
  apakahHarusTampilOnboarding,
  apakahPenggunaLama,
  geserTanggalISO,
  hitungRingkasanUsahaDashboard,
  KELOMPOK_NAVIGASI_CUANKIT,
  pilihDaftarRekomendasiAcademyDashboard,
  pilihRekomendasiAcademyDashboard,
  susunInformasiUsahaDashboard,
  tentukanKondisiOperasionalDashboard,
} from "../lib/dashboard";
import { dirtyDozenCases } from "../firestore.rules.test";

// localStorage tiruan supaya lib/usahaSaya bisa diuji di Node
const gudang: Record<string, string> = {};
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => (k in gudang ? gudang[k] : null),
    setItem: (k: string, v: string) => { gudang[k] = v; },
  },
};
let gagal = 0;
const ok = (nama: string, kondisi: boolean, info?: unknown) => { if (!kondisi) gagal++; console.log(kondisi ? "OK  " : "GAGAL", nama, info ?? ""); };

const e = ringkasanTemplate("es-teh-jumbo")!;
ok("es teh: laba/cup 3000", e.labaPerUnit === 3000);
ok("es teh: BEP bulanan 82", e.bepUnitBulanan === 82, e.bepUnitBulanan);
ok("es teh: laba kotor 1.8jt", e.labaKotorBulanan === 1800000);
ok("es teh: laba bersih 1.555.000", e.labaBersihBulanan === 1555000, e.labaBersihBulanan);
ok("es teh: balik modal 234 unit", e.balikModalUnit === 234, e.balikModalUnit);
ok("format rupiah", formatRupiah(1555000) === "Rp 1.555.000" && formatRupiah(-5000) === "-Rp 5.000", formatRupiah(-5000));
ok("harga <= HPP -> BEP 0", hitungRingkasan({modalAwal:1e6,biayaTetap:1e5,hpp:5000,harga:5000,penjualanHarian:10}).bepUnitBulanan === 0);

// pinjaman: 20jt, 6%, 24 bln
const flat = hitungPinjaman(20_000_000, 6, 24, "flat");
ok("pinjaman flat cicilan 933.333", Math.round(flat.cicilan) === 933333, Math.round(flat.cicilan));
const ef = hitungPinjaman(20_000_000, 6, 24, "efektif");
ok("pinjaman efektif cicilan 886.412 (hitung manual PMT)", Math.abs(ef.cicilan - 886412) < 2, Math.round(ef.cicilan));
ok("pinjaman efektif bunga 0% = pokok/n", Math.round(hitungPinjaman(12e6, 0, 12, "efektif").cicilan) === 1000000);
ok("efektif total bunga < flat", ef.totalBunga < flat.totalBunga);

// state awal simulasi
const a = buatStateAwalSimulasi({ usaha: "es-teh-jumbo" });
ok("simulasi ?usaha=es-teh-jumbo (server)", a.namaUsaha === "Es Teh Jumbo" && a.modalAwal === 700000 && a.hpp === 2000 && a.harga === 5000 && a.biayaTetap === 245000 && a.catatan === null, a);
const b = buatStateAwalSimulasi({});
ok("simulasi tanpa param: judul tidak 'Simulasi Simulasi'", b.namaUsaha === null && b.catatan !== null);
const c = buatStateAwalSimulasi({ hpp: "9000", harga: "15000", biayaTetap: "500000" });
ok("simulasi dari kalkulator HPP", c.hpp === 9000 && c.harga === 15000 && c.biayaTetap === 500000 && c.catatan !== null && c.catatan.includes("overhead"), c.sumberData);
const lama = ideUsahaList.find((i) => !databaseUsaha.some((u) => u.id === i.id))!;
const d = buatStateAwalSimulasi({ usaha: lama.id });
ok("ide non-template diberi peringatan estimasi kasar", d.catatan !== null && d.sumberData === "Estimasi kasar", d.namaUsaha);
ok("param array/ngawur aman", buatStateAwalSimulasi({ usaha: ["x", "y"], hpp: "abc" }).hpp === 8000);

// afiliasi
ok("tautan GANTI-LINK disembunyikan", getRekomendasiByJenisUsaha("kuliner").length === 0);

// template per kategori
const jasa = ideUsahaList.find((i) => i.id === "jasa-desain")!;
ok("jasa desain: langkah & tantangan sesuai kategori", !jasa.langkahAwal[0].includes("menu") && !jasa.tantangan.includes("rasa"), jasa.langkahAwal[0]);
ok("potensiPasar palsu 'Tinggi' dihapus", jasa.potensiPasar === undefined);

// matching: 'belumAda' tidak lagi meloloskan keterampilan wajib
const top = getTop3({ modal: "kecil", waktu: "sampingan", keterampilan: ["belumAda"], sumberDaya: ["tidakAda"], preferensi: ["kerjaMandiri"], pengalaman: "belumPernah", targetLabaBulanan: 2000000 });
ok("matching tetap menghasilkan 3 rekomendasi", top.length === 3, top.map((t) => t.ide.nama));

// target cuan: biaya tetap ikut dihitung, angka bulanan dan harian konsisten
const t0 = hitungTargetLaba(3000000, 0, 15000, 9000);
ok("target cuan tanpa biaya tetap: 500 unit/bulan, 17/hari", t0.unitBulanan === 500 && t0.unitHarian === 17, t0);
ok("target cuan: omzet bulanan = unit bulanan x harga (7.500.000)", t0.omzetBulanan === 7500000 && t0.omzetHarian === 250000, t0);
const t1 = hitungTargetLaba(3000000, 2000000, 15000, 9000);
ok("target cuan dengan biaya tetap 2jt: 834 unit/bulan", t1.unitBulanan === 834 && t1.labaBersihEstimasi >= 3000000, t1);
ok("target cuan: harga <= HPP tidak bisa dihitung", !hitungTargetLaba(3000000, 0, 9000, 9000).bisaHitung && hitungTargetLaba(3000000, 0, 9000, 9000).unitBulanan === 0);

// BEP contoh README: harga 20.000, HPP 12.000, biaya tetap 4.000.000 -> 500 unit
const bep = hitungRingkasan({ modalAwal: 0, biayaTetap: 4000000, hpp: 12000, harga: 20000, penjualanHarian: 20 });
ok("BEP contoh: 500 unit/bulan", bep.bepUnitBulanan === 500, bep.bepUnitBulanan);

// ---- alur antar halaman & Usaha Saya ----
const sim = buatEntriUsaha({ nama: "Kedai Z", hpp: 7000, harga: 12000, penjualan: 20, modalAwal: 700000, biayaTetap: 245000, usahaId: "es-teh-jumbo", jenis: "kuliner" });
ok("simpan baru -> 'baru'", simpanUsahaSaya(sim) === "baru" && bacaUsahaSaya().length === 1);
ok("balik modal tersimpan: 700.000 / 5.000 = 140 unit", bacaUsahaSaya()[0].bep === 140, bacaUsahaSaya()[0].bep);
// Target Cuan menyimpan dengan nama sama, tidak tahu modal -> modal lama dipertahankan, tidak dobel
const targetEntri = buatEntriUsaha({ nama: "Kedai Z", hpp: 7000, harga: 12000, penjualan: 25, targetLaba: 3000000 });
ok("simpan nama sama -> 'diperbarui' tanpa duplikat", simpanUsahaSaya(targetEntri) === "diperbarui" && bacaUsahaSaya().length === 1);
const gabung = bacaUsahaSaya()[0];
ok("modal & biaya tetap lama dipertahankan", gabung.modalAwal === 700000 && gabung.biayaTetap === 245000, gabung);
ok("target baru menimpa, usahaId tetap", gabung.targetPenjualan === 25 && gabung.targetLaba === 3000000 && gabung.usahaId === "es-teh-jumbo", gabung);
ok("balik modal dihitung ulang dari data gabungan", gabung.bep === 140, gabung.bep);
ok("nama berbeda -> entri kedua", simpanUsahaSaya(buatEntriUsaha({ nama: "Produk B", hpp: 5000, harga: 9000, penjualan: 10, modalAwal: 0 })) === "baru" && bacaUsahaSaya().length === 2);
ok("harga <= HPP -> balik modal 0", buatEntriUsaha({ nama: "X", hpp: 9000, harga: 9000, penjualan: 5, modalAwal: 1e6 }).bep === 0);

const link = hrefSimulasi({ nama: "Kedai Z & Co", hpp: 7000, harga: 12000, biayaTetap: 245000, modalAwal: 0, penjualan: 20 }, "bep");
ok("tautan Simulasi membawa angka, nama di-encode, nol dibuang", link.startsWith("/simulasi?dari=bep") && link.includes("nama=Kedai%20Z%20%26%20Co") && link.includes("hpp=7000") && link.includes("biayaTetap=245000") && !link.includes("modalAwal"), link);
ok("tautan BEP & Target membawa angka", hrefBEP({ hpp: 7000, harga: 12000, biayaTetap: 245000 }).includes("biayaTetap=245000") && hrefTarget({ hpp: 7000, harga: 12000 }).startsWith("/target-cuan?hpp=7000&harga=12000"));
ok("tautan HPP: template > jenis > polos", hrefHPP({ usahaId: "es-teh-jumbo" }).includes("usaha=es-teh-jumbo") && hrefHPP({ jenis: "kuliner" }).includes("jenis=kuliner") && hrefHPP({}) === "/kalkulator-hpp#kalkulator");

const dariBep = buatStateAwalSimulasi({ dari: "bep", nama: "Kedai Z", hpp: "7000", harga: "12000", biayaTetap: "1000000", penjualan: "15" });
ok("Simulasi dari BEP: angka, nama, tanpa catatan overhead", dariBep.sumberData === "Dari Kalkulator BEP" && dariBep.namaUsaha === "Kedai Z" && dariBep.catatan === null && dariBep.biayaTetap === 1000000 && dariBep.hpp === 7000 && dariBep.penjualan === 15, dariBep);
ok("Simulasi dari Usaha Saya & Target Cuan dikenali", buatStateAwalSimulasi({ dari: "usaha-saya", hpp: "1", harga: "2" }).sumberData === "Dari Usaha Saya" && buatStateAwalSimulasi({ dari: "target", hpp: "1", harga: "2" }).sumberData === "Dari Target Cuan");
ok("Simulasi dari HPP (tanpa 'dari') tetap memberi catatan overhead", (buatStateAwalSimulasi({ hpp: "7000", harga: "12000" }).catatan ?? "").includes("overhead"));

// ---- PWA: manifest, ikon, service worker ----
function ukuranPNG(path: string): [number, number] | null {
  if (!existsSync(path)) return null;
  const b = readFileSync(path);
  return b.readUInt32BE(1) === 0x504e47 || b.slice(1, 4).toString() === "PNG" ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null;
}
const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf-8"));
ok("manifest: nama, start_url, display standalone", !!manifest.name && !!manifest.short_name && manifest.start_url.startsWith("/") && manifest.display === "standalone", manifest.display);
const ikon: { src: string; sizes: string; purpose: string }[] = manifest.icons;
const semuaIkonSesuai = ikon.every((i) => { const u = ukuranPNG("public" + i.src); return !!u && i.sizes === `${u[0]}x${u[1]}`; });
ok("manifest: semua ikon ada dan ukurannya sama dengan yang ditulis", semuaIkonSesuai, ikon.map((i) => i.src));
ok("manifest: ada ikon 192, 512, dan maskable", ikon.some((i) => i.sizes === "192x192") && ikon.some((i) => i.sizes === "512x512" && i.purpose === "any") && ikon.some((i) => i.purpose === "maskable"));
ok("ikon layar utama iOS 180x180", JSON.stringify(ukuranPNG("public/apple-touch-icon.png")) === "[180,180]");
ok("service worker punya handler fetch + halaman offline ada", readFileSync("public/sw.js", "utf-8").includes('addEventListener("fetch"') && existsSync("public/offline.html"));
ok("shortcut manifest menuju halaman yang ada", manifest.shortcuts.every((x: { url: string }) => existsSync("app" + x.url.split("#")[0].replace(/\/$/, "") + "/page.tsx")), manifest.shortcuts.map((x: { url: string }) => x.url));

// ---- kontak, halaman 404/error, gambar pratinjau, testimoni ----
const baca = (p: string) => readFileSync(p, "utf-8") as string;
const EMAIL = "cuankitadmin@gmail.com";
ok("email kontak terpusat di lib/situs.ts", baca("lib/situs.ts").includes(EMAIL));
ok("Tentang, Privasi, Footer, dan halaman error memakai kontak itu", ["app/tentang/page.tsx", "app/privasi/page.tsx", "components/Footer.tsx", "app/error.tsx"].every((f) => /EMAIL_KONTAK|mailtoKontak/.test(baca(f))));
ok("Privasi tidak lagi menunjuk ke kontak yang tidak ada", !baca("app/privasi/page.tsx").includes("kontak yang tersedia di halaman"));
ok("halaman 404 dan error ada", existsSync("app/not-found.tsx") && existsSync("app/error.tsx") && baca("app/error.tsx").startsWith('"use client"'));
ok("gambar pratinjau 1200x630 + teks alt", JSON.stringify(ukuranPNG("app/opengraph-image.png")) === "[1200,630]" && JSON.stringify(ukuranPNG("app/twitter-image.png")) === "[1200,630]" && existsSync("app/opengraph-image.alt.txt"));
ok("testimoni dan artikel tidak tampil di beranda dashboard", !baca("app/page.tsx").includes("Testimonials") && !baca("app/page.tsx").includes("LatestArticles"));

// ---- tujuan tautan beranda, metadata per halaman, label overhead, halaman yatim ----
const berandaSrc = baca("app/page.tsx");
ok("beranda memakai BerandaDashboard ringkas dan halaman /alat memiliki tautan simulasi", berandaSrc.includes("BerandaDashboard") && baca("app/alat/page.tsx").includes('"/simulasi"'));
ok("Hero 'Sudah Punya Ide Usaha?' ke simulasi bebas", /href="\/simulasi"[^>]*>\s*Sudah Punya Ide Usaha\?/.test(baca("components/Hero.tsx")));
const og = denganOG({ title: "Tentang Kami", description: "Deskripsi uji.", alternates: { canonical: "/tentang" } });
const ogx = og.openGraph as unknown as { title: string; description: string; url: string; images: { url: string; width: number }[] };
ok("denganOG mengisi judul, deskripsi, url, dan gambar", ogx.title === "Tentang Kami | CuanKit" && ogx.description === "Deskripsi uji." && ogx.url === "/tentang" && ogx.images[0].url === "/opengraph-image.png" && ogx.images[0].width === 1200, og);
ok("denganOG mempertahankan title/description/alternates asli", og.title === "Tentang Kami" && og.description === "Deskripsi uji." && (og.alternates as { canonical: string }).canonical === "/tentang");
const halaman = ["alat", "analisis-usaha", "artikel", "bantuan", "buku-kas", "generator-nota", "kalkulator-bep", "kalkulator-gaji", "kalkulator-hpp", "kalkulator-pinjaman", "katalog", "laporan", "paket", "peta-musiman", "privasi", "produk", "profil-usaha", "simulasi", "skala-produksi", "stok", "target-cuan", "template-usaha", "tentang", "usaha-saya", "utang-piutang"];
const belumOG = halaman.filter((h) => !baca(`app/${h}/page.tsx`).includes("denganOG("));
ok("semua halaman memakai denganOG (judul pratinjau link benar)", belumOG.length === 0, belumOG);
ok("CuanKit 2.0: tanpa fitur AI & harga Pro Rp19.900/bln atau Rp199.000/thn", !existsSync("app/asisten-ai/page.tsx") && !existsSync("app/api/ai/analisis/route.ts") && HARGA_PREMIUM_BULANAN === 19900 && HARGA_PREMIUM_TAHUNAN === 199000);
ok("halaman artikel memakai denganOG tipe article", baca("app/artikel/[slug]/page.tsx").includes('"article"'));
const presetSrc = baca("lib/presets.ts");
ok("label overhead tidak lagi memuat kemasan/benang (biaya per produk)", !/overheadLabel: "[^"]*(kemasan|benang)/i.test(presetSrc));
ok("Peta Musiman tidak yatim: ada di halaman Alat", baca("app/alat/page.tsx").includes('"/peta-musiman"'));

ok("nama bawaan ('Usaha dari ...') tidak ikut terkirim sebagai nama usaha di tautan BEP/Target Cuan", !baca("components/KalkulatorBEP.tsx").includes("nama: namaAwal") && !baca("components/TargetCuan.tsx").includes("nama: namaAwal") && baca("components/TargetCuan.tsx").includes("nama: namaUsaha"));

// ---- rekomendasi: skor sama tidak boleh selalu dimenangkan ide yang ditulis paling awal ----
const modalSapuan = ["kecil", "sedang", "besar", "sangatBesar"] as const;
const waktuSapuan = ["sampingan", "paruhWaktu", "penuhWaktu"] as const;
const pengSapuan = ["belumPernah", "pernahSedikit", "sudahBerpengalaman"] as const;
const targetSapuan = [1000000, 3000000, 5000000, 10000000];
const ketSapuan = [["memasak"], ["memasak", "jualan"], ["jualan"], ["desain"], ["menjahit"], ["belumAda"]] as const;
const sdSapuan = [["alatMasak"], ["lokasiStrategis", "alatMasak"], ["tidakAda"], ["medsosBesar"]] as const;
const prefSapuan = [["buatSendiri"], ["interaksiLangsung"], ["jualBarangOrang"]] as const;
const muncul: Record<string, number> = {}; let kombinasi = 0; let rusak = 0;
for (const m of modalSapuan) for (const w of waktuSapuan) for (const p of pengSapuan) for (const t of targetSapuan) for (const k of ketSapuan) for (const sd of sdSapuan) for (const f of prefSapuan) {
  kombinasi++;
  const top = hitungKecocokan({ modal: m, waktu: w, keterampilan: [...k], sumberDaya: [...sd], preferensi: [...f], pengalaman: p, targetLabaBulanan: t }).slice(0, 3);
  if (top.length < 3 || top.some((x) => !isFinite(x.skor))) rusak++;
  for (const x of top) muncul[x.ide.id] = (muncul[x.ide.id] ?? 0) + 1;
}
const jumlahBerbeda = Object.keys(muncul).length;
const terbanyak = Math.max(...Object.values(muncul)) / kombinasi;
ok(`rekomendasi: ${kombinasi} kombinasi jawaban, selalu 3 hasil dan skor valid`, rusak === 0, rusak);
ok(`rekomendasi: minimal 26 ide berbeda pernah tampil di 3 teratas (sekarang ${jumlahBerbeda}; sebelum perbaikan 24 pada sapuan yang sama)`, jumlahBerbeda >= 26, jumlahBerbeda);
ok("rekomendasi: Es Teh Jumbo, Es Jeruk, Kopi, dan Bakso kini bisa tampil", ["es-teh-jumbo", "es-jeruk", "kopi-minuman-sederhana", "bakso"].every((id) => (muncul[id] ?? 0) > 0), muncul);
ok(`rekomendasi: dominasi satu ide berkurang (maks ${(terbanyak * 100).toFixed(0)}% dari semua hasil; sebelum perbaikan Nasi Goreng 62% pada sapuan yang sama)`, terbanyak < 0.55, terbanyak);
const dua = JSON.stringify(hitungKecocokan({ modal: "sedang", waktu: "sampingan", keterampilan: ["memasak"], sumberDaya: ["alatMasak"], preferensi: ["buatSendiri"], pengalaman: "belumPernah", targetLabaBulanan: 1000000 }).slice(0, 5).map((x) => x.ide.id));
ok("rekomendasi: hasil stabil (jawaban sama = urutan sama)", dua === JSON.stringify(hitungKecocokan({ modal: "sedang", waktu: "sampingan", keterampilan: ["memasak"], sumberDaya: ["alatMasak"], preferensi: ["buatSendiri"], pengalaman: "belumPernah", targetLabaBulanan: 1000000 }).slice(0, 5).map((x) => x.ide.id)));

// ---- isian angka tidak boleh negatif, label terhubung ke kolom, unduhan gagal ada pesan ----
ok("angkaNonNegatif: negatif, teks, kosong -> 0; desimal dan notasi tetap", angkaNonNegatif("-5000") === 0 && angkaNonNegatif("abc") === 0 && angkaNonNegatif("") === 0 && angkaNonNegatif("12.5") === 12.5 && angkaNonNegatif("1e3") === 1000 && angkaNonNegatif("0") === 0);
const komponen = ["HPPCalculator", "KalkulatorBEP", "KalkulatorGaji", "KalkulatorPinjaman", "TargetCuan"];
ok("tidak ada lagi isian yang menerima angka negatif", komponen.every((c) => !/Number\(e\.target\.value\) \|\| 0/.test(baca(`components/${c}.tsx`))), komponen);
const berLabel = ["HPPCalculator", "KalkulatorBEP", "KalkulatorGaji", "KalkulatorPinjaman", "TargetCuan", "UsahaSaya", "SimulasiUsaha", "TombolSimpanUsaha"];
const labelTanpaHtmlFor = berLabel.filter((c) => { const src = baca(`components/${c}.tsx`); return (src.match(/<label\b/g) ?? []).length > (src.match(/htmlFor=/g) ?? []).length; });
ok("semua label terhubung ke kolom isian (htmlFor)", labelTanpaHtmlFor.length === 0, labelTanpaHtmlFor);
ok("tombol unduh menampilkan pesan bila gagal", baca("components/TombolUnduh.tsx").includes("catch") && baca("components/TombolUnduh.tsx").includes('role="alert"'));
ok("gaji bersih tidak negatif", baca("components/KalkulatorGaji.tsx").includes("Math.max(0, gajiKotor - potongan)"));
ok("sitemap: tanggal pembaruan sudah Oktober 2026", baca("app/sitemap.ts").includes("2026-10"));

const simSrc = baca("components/SimulasiUsaha.tsx");
ok("Simulasi: skenario penjualan tidak dibulatkan ke angka asli untuk usaha 1 unit/hari", simSrc.includes("bulatSatuDesimal(penjualan * 0.8)") && simSrc.includes("bulatSatuDesimal(penjualan * 1.2)") && Math.round(1 * 0.8 * 10) / 10 === 0.8 && Math.round(1 * 1.2 * 10) / 10 === 1.2);
ok("Simulasi: 'Hitung HPP Saya' memakai data template untuk semua kategori", !/kategoriId === "kuliner" && !awal\.catatan/.test(simSrc));

ok("CuanKit 2.0 manifest memakai tema hijau tua", manifest.theme_color === "#14532D" && manifest.background_color === "#F8FAFC");
ok("Backup data mencakup Katalog Digital (toko & produk)", baca("lib/backupData.ts").includes("katalogToko") && baca("lib/backupData.ts").includes("katalogProduk"));
ok("Buku Kas: bukaFormTambah mereset editingId & form", /function bukaFormTambah\(\)[\s\S]{0,160}setEditingId\(null\)/.test(baca("components/BukuKasHarian.tsx")));
ok("Laporan Keuangan konsisten mengecek akses CSV CuanKit Pro", baca("components/LaporanUsahaClient.tsx").includes("ekspor_laporan_lanjutan"));
ok("Login Google mencatat error console, memetakan unauthorized-domain, dan tampil di semua panel login", baca("components/FirebaseProvider.tsx").includes("auth/unauthorized-domain") && baca("components/FirebaseProvider.tsx").includes("console.error") && ["components/BerandaDashboard.tsx", "components/PaketLanggananClient.tsx", "components/AuthAkunPanel.tsx"].every((f) => baca(f).includes("AuthErrorAlert")));

const blueprint = JSON.parse(baca("firebase-blueprint.json"));
const rulesSrc = baca("firestore.rules");
const providerSrc = baca("components/FirebaseProvider.tsx");
ok("UserProfile blueprint memuat uid, displayName, email, photoURL, plan, dan masa berlaku langganan", ["uid", "displayName", "email", "photoURL", "plan", "subscriptionStatus", "subscriptionStartAt", "subscriptionEndAt"].every((k) => k in blueprint.entities.UserProfile.properties));
ok("Firestore rules mengunci profil (pemilik/admin) dan melarang self-upgrade status Pro oleh pengguna", rulesSrc.includes("allow get: if isValidId(userId) && (isOwner(userId) || isAdmin());") && rulesSrc.includes("allow list: if isAdmin();") && rulesSrc.includes("incoming().plan == 'gratis'") && rulesSrc.includes("incoming().plan == existing().plan") && rulesSrc.includes("isAdminUpdateSubscriptionAction()") && rulesSrc.includes("isEffectivePro("));
ok("FirebaseProvider menyimpan dan menyinkronkan photoURL, nama, email, dan status Gratis awal ke Firestore UID", providerSrc.includes("sanitasiPhotoUrl") && providerSrc.includes("photoURL: safePhotoUrl") && providerSrc.includes('plan: "gratis"') && providerSrc.includes('subscriptionStatus: "none"') && providerSrc.includes('doc(db, "users", user.uid)'));
ok("UI profil menampilkan foto Google (UserAvatar), nama, email, status Gratis/Pro, dan tombol Keluar", existsSync("components/UserAvatar.tsx") && ["components/PaketLanggananClient.tsx", "components/AuthAkunPanel.tsx", "components/Header.tsx", "components/BerandaDashboard.tsx"].every((f) => baca(f).includes("UserAvatar")) && baca("components/PaketLanggananClient.tsx").includes("Status Akun:") && baca("components/PaketLanggananClient.tsx").includes("Keluar"));

// ---- Hak akses Gratis vs Pro & penurunan otomatis saat masa berlaku habis ----
const sekarangMs = Date.UTC(2026, 11, 4, 12, 0, 0);
const evalBaru = evaluasiStatusLangganan({ plan: "gratis", subscriptionStatus: "none", subscriptionStartAt: null, subscriptionEndAt: null }, sekarangMs);
ok(
  "Pengguna baru otomatis Gratis: fitur Gratis terbuka & seluruh fitur Pro terkunci",
  evalBaru.effectivePlan === "gratis" &&
    !evalBaru.isProActive &&
    cekAksesFitur(evalBaru.effectivePlan, "kalkulator_hpp") &&
    cekAksesFitur(evalBaru.effectivePlan, "kalkulator_bep") &&
    cekAksesFitur(evalBaru.effectivePlan, "simulasi_usaha") &&
    cekAksesFitur(evalBaru.effectivePlan, "artikel_panduan") &&
    cekAksesFitur(evalBaru.effectivePlan, "generator_nota_buat") &&
    !cekAksesFitur(evalBaru.effectivePlan, "buku_kas_dasar") &&
    !cekAksesFitur(evalBaru.effectivePlan, "generator_nota_tanpa_batas") &&
    !cekAksesFitur(evalBaru.effectivePlan, "utang_piutang_dasar") &&
    !cekAksesFitur(evalBaru.effectivePlan, "manajemen_stok_lengkap") &&
    !cekAksesFitur(evalBaru.effectivePlan, "katalog_digital_ekstra") &&
    !cekAksesFitur(evalBaru.effectivePlan, "ekspor_laporan_lanjutan") &&
    !cekAksesFitur(evalBaru.effectivePlan, "backup_data") &&
    hitungStatusKuotaNota(evalBaru.effectivePlan, 0).bolehBuat === false
);

const evalProAktif = evaluasiStatusLangganan({ plan: "premium", subscriptionStatus: "active", subscriptionStartAt: new Date(sekarangMs - 86_400_000), subscriptionEndAt: new Date(sekarangMs + 5 * 86_400_000) }, sekarangMs);
ok(
  "Pengguna Pro aktif dapat mengakses seluruh fitur premium & simpan riwayat nota tanpa batas",
  evalProAktif.effectivePlan === "premium" &&
    evalProAktif.isProActive &&
    evalProAktif.sisaHari === 5 &&
    cekAksesFitur(evalProAktif.effectivePlan, "buku_kas_dasar") &&
    cekAksesFitur(evalProAktif.effectivePlan, "generator_nota_tanpa_batas") &&
    cekAksesFitur(evalProAktif.effectivePlan, "manajemen_stok_lengkap") &&
    cekAksesFitur(evalProAktif.effectivePlan, "katalog_digital_ekstra") &&
    cekAksesFitur(evalProAktif.effectivePlan, "ekspor_laporan_lanjutan") &&
    cekAksesFitur(evalProAktif.effectivePlan, "backup_data") &&
    hitungStatusKuotaNota(evalProAktif.effectivePlan, 25).bolehBuat
);

const evalKedaluwarsa = evaluasiStatusLangganan({ plan: "premium", subscriptionStatus: "active", subscriptionStartAt: new Date(sekarangMs - 40 * 86_400_000), subscriptionEndAt: new Date(sekarangMs - 1000) }, sekarangMs);
ok(
  "Jika masa langganan berakhir, akses otomatis kembali Gratis dan fitur Pro terkunci",
  evalKedaluwarsa.effectivePlan === "gratis" &&
    evalKedaluwarsa.isExpired &&
    !evalKedaluwarsa.isProActive &&
    cekAksesFitur(evalKedaluwarsa.effectivePlan, "kalkulator_hpp") &&
    cekAksesFitur(evalKedaluwarsa.effectivePlan, "generator_nota_buat") &&
    !cekAksesFitur(evalKedaluwarsa.effectivePlan, "buku_kas_dasar") &&
    !cekAksesFitur(evalKedaluwarsa.effectivePlan, "manajemen_stok_lengkap") &&
    !cekAksesFitur(evalKedaluwarsa.effectivePlan, "katalog_digital_ekstra") &&
    !cekAksesFitur(evalKedaluwarsa.effectivePlan, "backup_data") &&
    hitungStatusKuotaNota(evalKedaluwarsa.effectivePlan, 15).bolehBuat === false
);

ok(
  "Firestore rules mengunci semua koleksi Pro dengan isProAccount()",
  rulesSrc.includes("function isProAccount()") &&
    rulesSrc.includes("match /invoices/{invoiceId}") &&
    rulesSrc.includes("match /transactions/{transactionId}") &&
    rulesSrc.includes("match /inventory/{itemId}") &&
    rulesSrc.includes("match /debts/{debtId}") &&
    rulesSrc.includes("match /catalogStores/{slug}") &&
    (rulesSrc.match(/isProAccount\(\)/g) ?? []).length >= 20
);

ok(
  "Seluruh halaman Pro memakai ProFeatureGate & listener terlindungi isProActive",
  ["components/BukuKasHarian.tsx", "components/ManajemenStok.tsx", "components/KatalogManager.tsx", "components/LaporanUsahaClient.tsx", "components/UtangPiutangManager.tsx"].every(
    (f) => baca(f).includes("ProFeatureGate") && baca(f).includes("isProActive") && baca(f).includes("effectivePlan")
  ) &&
    ["components/NotificationBell.tsx", "components/Header.tsx", "components/BerandaDashboard.tsx", "components/AuthAkunPanel.tsx", "components/GeneratorNota.tsx", "components/PaketLanggananClient.tsx"].every((f) => baca(f).includes("effectivePlan")) &&
    existsSync("lib/adminLangganan.ts") &&
    existsSync("components/AdminLanggananPanel.tsx")
);

// ---- Audit Keamanan & Operasional: Strict Expiry, Perpanjangan Pro Admin, Sanitasi Gambar ----
const evalTanpaEndAt = evaluasiStatusLangganan({ plan: "premium", subscriptionStatus: "active", subscriptionStartAt: new Date(sekarangMs - 86_400_000), subscriptionEndAt: null }, sekarangMs);
const evalTanpaStatus = evaluasiStatusLangganan({ plan: "premium", subscriptionEndAt: new Date(sekarangMs + 5 * 86_400_000) }, sekarangMs);
ok(
  "Keamanan langganan: plan premium tanpa subscriptionEndAt atau status active tidak dianggap Pro",
  !evalTanpaEndAt.isProActive &&
    evalTanpaEndAt.effectivePlan === "gratis" &&
    !evalTanpaStatus.isProActive &&
    evalTanpaStatus.effectivePlan === "gratis"
);

const awalAktif = new Date(sekarangMs - 5 * 86_400_000);
const akhirAktif = new Date(sekarangMs + 10 * 86_400_000);
const jadwalPerpanjang = hitungJadwalLanggananAdmin({
  profilSekarang: {
    plan: "premium",
    subscriptionStatus: "active",
    subscriptionStartAt: awalAktif,
    subscriptionEndAt: akhirAktif,
  },
  durasiHari: 30,
  mode: "perpanjang",
  now: new Date(sekarangMs),
});
ok(
  "Admin perpanjang Pro aktif menambahkan +30 hari di atas sisa 10 hari (= +40 hari dari sekarang)",
  jadwalPerpanjang.diperpanjangDariAktif &&
    jadwalPerpanjang.startAt.getTime() === awalAktif.getTime() &&
    jadwalPerpanjang.endAt.getTime() === akhirAktif.getTime() + 30 * 86_400_000
);

const jadwalBaru = hitungJadwalLanggananAdmin({
  profilSekarang: {
    plan: "gratis",
    subscriptionStatus: "expired",
    subscriptionStartAt: awalAktif,
    subscriptionEndAt: new Date(sekarangMs - 1000),
  },
  durasiHari: 30,
  mode: "perpanjang",
  now: new Date(sekarangMs),
});
ok(
  "Admin aktivasi Pro untuk akun Gratis/kedaluwarsa dimulai dari waktu sekarang",
  !jadwalBaru.diperpanjangDariAktif &&
    jadwalBaru.startAt.getTime() === sekarangMs &&
    jadwalBaru.endAt.getTime() === sekarangMs + 30 * 86_400_000
);

ok(
  "Sanitasi gambar data-URL menerima raster PNG/JPEG/WebP dan menolak SVG/script",
  sanitasiImageDataUrl("data:image/jpeg;base64,/9j/4AAQ", 120000) === "data:image/jpeg;base64,/9j/4AAQ" &&
    sanitasiImageDataUrl("data:image/svg+xml;base64,PHN2Zz4=", 120000) === "" &&
    sanitasiImageDataUrl("javascript:alert(1)", 120000) === "" &&
    sanitasiImageDataUrl("", 120000) === ""
);

ok(
  "Firestore rules menegakkan isEffectivePro ketat, isValidImageDataUrl, dan validasi waktu akhir admin",
  rulesSrc.includes("'subscriptionEndAt' in userData") &&
    rulesSrc.includes("userData.subscriptionEndAt is timestamp") &&
    rulesSrc.includes("userData.subscriptionEndAt > request.time") &&
    rulesSrc.includes("function isValidImageDataUrl(val, maxLen)") &&
    rulesSrc.includes("incoming().subscriptionEndAt > request.time") &&
    rulesSrc.includes("request.auth.token.email.lower() == 'cuantrick@gmail.com'")
);

// ---- CuanKit Academy: Kurikulum Lengkap (14 Materi, 70 Soal, 10 Badge, 2 Sertifikat Jalur) ----
const academySrc = baca("lib/academy.ts");
const expectedBadgeTitles = [
  "Penjelajah Usaha",
  "Penemu Ide",
  "Pengamat Pasar",
  "Perencana Usaha",
  "Pengelola Modal",
  "Ahli HPP",
  "Penentu Harga",
  "Pengelola Keuangan",
  "Pengelola Stok",
  "Pengembang Usaha",
];

const totalSoalAcademy = KURIKULUM_AWAL_CUANKIT.quizzes.reduce(
  (sum, q) => sum + q.questions.length,
  0
);
const gratisCount = KURIKULUM_AWAL_CUANKIT.lessons.filter(
  (l) => l.tier === "gratis"
).length;
const proCount = KURIKULUM_AWAL_CUANKIT.lessons.filter(
  (l) => l.tier === "pro"
).length;

ok(
  "Kurikulum lengkap CuanKit Academy memuat 2 jalur, 4 modul, 14 materi (6 Gratis, 8 Pro), 70 soal kuis, dan 10 badge",
  KURIKULUM_AWAL_CUANKIT.tracks.length === 2 &&
    KURIKULUM_AWAL_CUANKIT.tracks[0].title === "Mulai Usaha" &&
    KURIKULUM_AWAL_CUANKIT.tracks[1].title === "Kembangkan Usaha" &&
    KURIKULUM_AWAL_CUANKIT.modules.length === 4 &&
    KURIKULUM_AWAL_CUANKIT.lessons.length === 14 &&
    gratisCount === 6 &&
    proCount === 8 &&
    KURIKULUM_AWAL_CUANKIT.contents.length === 14 &&
    KURIKULUM_AWAL_CUANKIT.quizzes.length === 14 &&
    totalSoalAcademy === 70 &&
    KURIKULUM_AWAL_CUANKIT.badges.length === 10 &&
    expectedBadgeTitles.every((title) =>
      KURIKULUM_AWAL_CUANKIT.badges.some((b) => b.title === title)
    ),
  {
    lessons: KURIKULUM_AWAL_CUANKIT.lessons.length,
    gratisCount,
    proCount,
    totalSoalAcademy,
    badges: KURIKULUM_AWAL_CUANKIT.badges.length,
  }
);

const lessonIdsSet = new Set(KURIKULUM_AWAL_CUANKIT.lessons.map((l) => l.id));
const moduleIdsSet = new Set(KURIKULUM_AWAL_CUANKIT.modules.map((m) => m.id));
const trackIdsSet = new Set(KURIKULUM_AWAL_CUANKIT.tracks.map((t) => t.id));

const allBoundsValid =
  lessonIdsSet.size === 14 &&
  moduleIdsSet.size === 4 &&
  trackIdsSet.size === 2 &&
  new Set(KURIKULUM_AWAL_CUANKIT.badges.map((b) => b.id)).size === 10 &&
  KURIKULUM_AWAL_CUANKIT.lessons.every(
    (l) =>
      trackIdsSet.has(l.trackId) &&
      moduleIdsSet.has(l.moduleId) &&
      l.title.length >= 1 &&
      l.title.length <= 140 &&
      l.summary.length >= 1 &&
      l.summary.length <= 320 &&
      l.objective.length <= 320 &&
      l.toolHref.length <= 120 &&
      l.toolLabel.length <= 80 &&
      l.illustrationKey.length <= 60 &&
      l.durationMinutes >= 3 &&
      l.durationMinutes <= 5
  ) &&
  KURIKULUM_AWAL_CUANKIT.contents.every(
    (c) =>
      lessonIdsSet.has(c.lessonId) &&
      c.sections.length >= 1 &&
      c.sections.length <= 10 &&
      c.sections.every((s) => s.heading.length > 0 && s.body.length > 40 && s.bullets.length >= 1) &&
      c.illustrationTitle.length <= 120 &&
      c.illustrationCaption.length <= 240 &&
      Object.keys(c.caseStudy).length === 5
  ) &&
  KURIKULUM_AWAL_CUANKIT.quizzes.every(
    (q) =>
      lessonIdsSet.has(q.lessonId) &&
      !("moduleId" in q) &&
      q.questions.length === 5 &&
      q.passingScore === BATAS_LULUS_KUIS &&
      q.questions.every(
        (qq) =>
          qq.question.length >= 3 &&
          qq.question.length <= 300 &&
          qq.options.length === 4 &&
          qq.options.every((opt) => opt.length > 0) &&
          qq.correctIndex >= 0 &&
          qq.correctIndex <= 3 &&
          qq.explanation.length >= 1 &&
          qq.explanation.length <= 400
      )
  ) &&
  KURIKULUM_AWAL_CUANKIT.badges.every(
    (b) =>
      b.title.length >= 1 &&
      b.title.length <= 100 &&
      b.description.length <= 240 &&
      b.requiredLessonIds.length >= 1 &&
      b.requiredLessonIds.every((lid) => lessonIdsSet.has(lid))
  );

ok(
  "Seluruh 14 materi, 70 soal kuis, dan 10 badge memenuhi batas panjang & skema Firestore Rules",
  allBoundsValid
);

ok(
  "Semua materi Academy terhubung ke tools CuanKit terkait (termasuk Utang-Piutang)",
  [
    "/simulasi",
    "/analisis-usaha",
    "/kalkulator-bep",
    "/kalkulator-hpp#kalkulator",
    "/generator-nota",
    "/buku-kas",
    "/stok",
    "/katalog",
    "/laporan",
  ].every((href) => KURIKULUM_AWAL_CUANKIT.lessons.some((l) => l.toolHref === href)) &&
    baca("components/AcademyLessonClient.tsx").includes('"/utang-piutang"')
);

ok(
  "Hak akses Academy: Gratis hanya membuka materi dasar, Pro membuka semua, Admin membuka semua",
  bolehAksesMateri("gratis", "gratis", false) &&
    !bolehAksesMateri("pro", "gratis", false) &&
    bolehAksesMateri("gratis", "premium", false) &&
    bolehAksesMateri("pro", "premium", false) &&
    bolehAksesMateri("pro", "gratis", true)
);

const sampleQuiz = KURIKULUM_AWAL_CUANKIT.quizzes[0].questions;
const jawabanBenarSemua = sampleQuiz.map((q) => q.correctIndex);
const jawabanEmpatBenar = sampleQuiz.map((q, idx) =>
  idx === 0 ? ((q.correctIndex + 1) % 4) : q.correctIndex
);
const jawabanTigaBenar = sampleQuiz.map((q, idx) =>
  idx < 2 ? ((q.correctIndex + 1) % 4) : q.correctIndex
);
ok(
  "Penilaian kuis 5 soal Academy: >= 70 lulus (100 dan 80), < 70 belum lulus (60)",
  nilaiKuisAcademy(sampleQuiz, jawabanBenarSemua).score === 100 &&
    nilaiKuisAcademy(sampleQuiz, jawabanBenarSemua).passed &&
    nilaiKuisAcademy(sampleQuiz, jawabanEmpatBenar).score === 80 &&
    nilaiKuisAcademy(sampleQuiz, jawabanEmpatBenar).passed &&
    nilaiKuisAcademy(sampleQuiz, jawabanTigaBenar).score === 60 &&
    !nilaiKuisAcademy(sampleQuiz, jawabanTigaBenar).passed
);

const mod1 = KURIKULUM_AWAL_CUANKIT.modules[0];
const track1 = KURIKULUM_AWAL_CUANKIT.tracks[0];
const track2 = KURIKULUM_AWAL_CUANKIT.tracks[1];
const progModSebagian = hitungProgresModul(mod1, mod1.lessonIds.slice(0, 2));
const progModPenuh = hitungProgresModul(mod1, mod1.lessonIds);
const progTrack1Penuh = hitungProgresJalur(track1, track1.requiredLessonIds);
const progTrack2Penuh = hitungProgresJalur(track2, track2.requiredLessonIds);
const badgeTerbuka = evaluasiBadgeTerbuka(
  KURIKULUM_AWAL_CUANKIT.badges.map((b) => ({ ...b })),
  ["mulai-mengenal-dunia-usaha"],
  []
);
ok(
  "Progres modul (3/3), jalur (7/7), badge otomatis, nomor sertifikat jalur, dan sinkronisasi bebas duplikasi terverifikasi",
  progModSebagian.persen === 67 &&
    !progModSebagian.lulusSemua &&
    progModPenuh.persen === 100 &&
    progModPenuh.lulusSemua &&
    progTrack1Penuh.total === 7 &&
    progTrack1Penuh.lulusSemua &&
    progTrack2Penuh.total === 7 &&
    progTrack2Penuh.lulusSemua &&
    badgeTerbuka.some((b) => b.id === "badge-penjelajah-usaha") &&
    /^CKA-J-[A-Z0-9]{10}$/.test(buatNomorSertifikat("user123", "jalur", "mulai-usaha")) &&
    DISCLAIMER_SERTIFIKAT_RESMI.includes("bukan sertifikasi kompetensi resmi") &&
    !academySrc
      .slice(
        academySrc.indexOf("export async function kirimJawabanKuis"),
        academySrc.indexOf("export async function muatSertifikatByNomor")
      )
      .includes('programType: "modul"') &&
    academySrc.includes("prevCreatedAt ?? serverTimestamp()") &&
    baca("components/AdminAcademyPanel.tsx").includes("LEGACY_ACADEMY_IDS_TO_CLEAN")
);

ok(
  "Rute Academy, navigasi utama, halaman admin Academy, dan aturan Firestore Academy terpasang lengkap",
  ["app/academy/page.tsx", "app/academy/belajar/[lessonId]/page.tsx", "app/academy/sertifikat/[certNumber]/page.tsx", "app/admin/academy/page.tsx"].every(
    (f) => existsSync(f) && baca(f).includes("denganOG(")
  ) &&
    baca("components/AppSidebar.tsx").includes('"/academy"') &&
    baca("components/MobileNav.tsx").includes('"/academy"') &&
    rulesSrc.includes("match /academyLessonContents/{lessonId}") &&
    rulesSrc.includes("match /academyQuizzes/{lessonId}") &&
    rulesSrc.includes("match /academyQuizStates/{stateId}") &&
    rulesSrc.includes("match /academyUserProgress/{userId}") &&
    rulesSrc.includes("match /academyCertificates/{certNumber}") &&
    rulesSrc.includes("matchesAcademyQuizRules(incoming())")
);

// ---- Sistem Profil Usaha & Pusat Data Produk Bersama ----
const profilSanitasi = sanitasiBusinessProfileInput({
  name: "  Warung Kopi Nusantara  ",
  category: "Kuliner & Minuman",
  description: "Kopi tubruk dan racikan susu segar.",
  address: "Jl. Asia Afrika No. 10",
  phone: "081234567890",
  logoData: "data:image/png;base64,iVBORw0KGgo=",
  startedAt: "2026-01-15",
  isActive: true,
});
let errorNamaKosong = false;
try {
  sanitasiBusinessProfileInput({
    name: "   ",
    category: "Lainnya",
    description: "",
    address: "",
    phone: "",
    logoData: "",
    startedAt: "",
    isActive: true,
  });
} catch {
  errorNamaKosong = true;
}
ok(
  "Tes 1 (Profil Usaha): sanitasi 8 field, validasi nama wajib, dan ID bawaan deterministik",
  profilSanitasi.name === "Warung Kopi Nusantara" &&
    profilSanitasi.startedAt === "2026-01-15" &&
    profilSanitasi.logoData.startsWith("data:image/png") &&
    sanitasiBusinessProfileInput({
      name: "Toko B",
      category: "",
      description: "",
      address: "",
      phone: "",
      logoData: "data:image/svg+xml;base64,PHN2Zz4=",
      startedAt: "bukan-tanggal",
      isActive: false,
    }).logoData === "" &&
    errorNamaKosong &&
    buatIdUsahaUtamaBawaan("uid_abc_123") === "biz_uid_abc_123_utama"
);

const usahaA: BusinessProfileRecord = {
  id: "biz-usaha-a",
  ownerId: "user-1",
  name: "Usaha A (Kedai Kopi)",
  category: "Kuliner & Minuman",
  description: "Kopi kekinian",
  address: "Bandung",
  phone: "081111111",
  logoData: "",
  startedAt: "2025-05-01",
  isActive: true,
};
const usahaB: BusinessProfileRecord = {
  id: "biz-usaha-b",
  ownerId: "user-1",
  name: "Usaha B (Laundry)",
  category: "Jasa & Layanan",
  description: "Laundry kiloan",
  address: "Cimahi",
  phone: "082222222",
  logoData: "",
  startedAt: "2026-02-10",
  isActive: true,
};
const daftarUsaha = [usahaA, usahaB];

ok(
  "Tes 2 & 3 (Multi-Usaha & Perpindahan Usaha Aktif): resolusi ID aktif dan fallback ke usaha aktif",
  daftarUsaha.length === 2 &&
    pilihUsahaAktifDariDaftar(daftarUsaha, "biz-usaha-b")?.id === "biz-usaha-b" &&
    pilihUsahaAktifDariDaftar(daftarUsaha, "biz-usaha-a")?.id === "biz-usaha-a" &&
    pilihUsahaAktifDariDaftar(daftarUsaha, "id-tidak-ada")?.id === "biz-usaha-a" &&
    pilihUsahaAktifDariDaftar([{ ...usahaA, isActive: false }, usahaB], null)?.id === "biz-usaha-b" &&
    pilihUsahaAktifDariDaftar([], "biz-usaha-a") === null
);

const produkSanitasi = sanitasiBusinessProductInput({
  name: "Es Kopi Susu Gula Aren",
  sku: "KOP-01",
  category: "Minuman",
  unit: "cup",
  hpp: 7500,
  sellPrice: 15000,
  description: "Racikan espresso + susu + aren",
  imageData: "",
  isActive: true,
});
const marginKopi = hitungMarginProduk(produkSanitasi.hpp, produkSanitasi.sellPrice);
const semuaProdukContoh: BusinessProductRecord[] = [
  {
    id: "prod-a1",
    ownerId: "user-1",
    businessId: usahaA.id,
    ...produkSanitasi,
  },
  {
    id: "prod-a2",
    ownerId: "user-1",
    businessId: usahaA.id,
    ...produkSanitasi,
    name: "Croissant Butter",
    sku: "ROT-02",
  },
  {
    id: "prod-b1",
    ownerId: "user-1",
    businessId: usahaB.id,
    name: "Cuci Setrika Kilat",
    sku: "LND-01",
    category: "Jasa & Layanan",
    unit: "kg",
    hpp: 3000,
    sellPrice: 8000,
    description: "Selesai 1 hari",
    imageData: "",
    isActive: true,
  },
];
const produkHanyaA = filterProdukUntukUsaha(semuaProdukContoh, usahaA.id);
const produkHanyaB = filterProdukUntukUsaha(semuaProdukContoh, usahaB.id);
ok(
  "Tes 4 (Isolasi Produk per Usaha): produk Usaha A tidak bercampur ke Usaha B dan margin dihitung tepat",
  produkHanyaA.length === 2 &&
    produkHanyaA.every((p) => p.businessId === usahaA.id) &&
    produkHanyaB.length === 1 &&
    produkHanyaB[0].id === "prod-b1" &&
    !produkHanyaB.some((p) => p.businessId === usahaA.id) &&
    filterProdukUntukUsaha(semuaProdukContoh, null).length === 0 &&
    marginKopi.labaUnit === 7500 &&
    marginKopi.marginPersen === 50 &&
    marginKopi.markupPersen === 100
);

ok(
  "Tes 5 (Keamanan Firestore & Blueprint): koleksi businesses & businessProducts terisolasi pemilik + parent business check",
  "activeBusinessId" in blueprint.entities.UserProfile.properties &&
    "BusinessProfile" in blueprint.entities &&
    "BusinessProduct" in blueprint.entities &&
    rulesSrc.includes("match /businesses/{businessId}") &&
    rulesSrc.includes("match /businessProducts/{productId}") &&
    rulesSrc.includes("function isValidActiveBusinessSwitch()") &&
    rulesSrc.includes("get(/databases/$(database)/documents/businesses/$(incoming().businessId)).data.ownerId == request.auth.uid") &&
    rulesSrc.includes("incoming().businessId == existing().businessId") &&
    ["B01", "B02", "B03", "B04"].every((id) => dirtyDozenCases.some((c) => c.id === id))
);

const konteksA = dariProfilUsahaKeKonteks(usahaA);
const produkDariHpp = dariHppKeProdukInput({
  name: "Dimsum Ayam",
  hppPerUnit: 1800,
  sellPrice: 3500,
  unit: "pcs",
});
const itemNotaDariProduk = dariProdukKeItemNota(semuaProdukContoh[0], 3);
const stokDariProduk = dariProdukKeStokInput(semuaProdukContoh[0], 20, 5);
const katalogDariProduk = dariProdukKeKatalogInput(semuaProdukContoh[0]);
const kasDariProduk = dariProdukKeKasMasukInput({
  product: semuaProdukContoh[0],
  qty: 2,
  date: "2026-12-06",
  businessId: usahaA.id,
});
const dokumenDitandai = tandaiDokumenDenganUsaha({ catatan: "Tes" }, usahaA.id);
const utangDenganUsaha = dariUtangDenganKonteksUsaha(
  {
    type: "piutang",
    partyName: "Pelanggan 1",
    partyPhone: "08123",
    totalAmount: 150000,
    transactionDate: "2026-12-06",
    dueDate: "2026-12-20",
    note: "Pesanan katering",
  },
  usahaA.id
);

ok(
  "Tes 6 & 7 (Adapter Lintas Fitur & Navigasi): HPP, Nota, Stok, Katalog, Kas, Utang, dan rute baru terpasang",
  konteksA?.businessId === usahaA.id &&
    produkDariHpp.hpp === 1800 &&
    itemNotaDariProduk.qty === 3 &&
    itemNotaDariProduk.harga === 15000 &&
    stokDariProduk.costPrice === 7500 &&
    katalogDariProduk.price === 15000 &&
    kasDariProduk.amount === 30000 &&
    kasDariProduk.businessId === usahaA.id &&
    dokumenDitandai.businessId === usahaA.id &&
    utangDenganUsaha.businessId === usahaA.id &&
    DAFTAR_KESIAPAN_INTEGRASI.length >= 7 &&
    ["app/profil-usaha/page.tsx", "app/produk/page.tsx"].every(
      (f) => existsSync(f) && baca(f).includes("denganOG(")
    ) &&
    (baca("components/AppSidebar.tsx") + baca("lib/dashboard.ts")).includes('"/profil-usaha"') &&
    (baca("components/AppSidebar.tsx") + baca("lib/dashboard.ts")).includes('"/produk"') &&
    baca("components/Header.tsx").includes('"/profil-usaha"') &&
    baca("components/BerandaDashboard.tsx").includes("PemilihUsahaAktif") &&
    baca("components/PaketLanggananClient.tsx").includes('"/profil-usaha"') &&
    baca("app/alat/page.tsx").includes('"/profil-usaha"') &&
    baca("app/sitemap.ts").includes('"/profil-usaha"')
);

const docsUntukBackfill = [
  { id: "tx-lama-1" },
  { id: "tx-sudah-terkait", businessId: "biz-existing" },
  { id: "tx-lama-2", businessId: "" },
];
const rencanaBackfill = siapkanRencanaBackfillIdempoten(docsUntukBackfill, usahaA.id);
const migrasiSrc = baca("lib/migrasiUsaha.ts");
ok(
  "Tes 8 (Migrasi Non-Destruktif): 9 koleksi lama aman, backfill idempoten tanpa duplikasi, dan tanpa deleteDoc",
  KOLEKSI_OPERASIONAL_LAMA.length === 9 &&
    periksaDokumenButuhTautanUsaha({ ownerId: "u1" }) &&
    !periksaDokumenButuhTautanUsaha({ ownerId: "u1", businessId: "biz-1" }) &&
    rencanaBackfill.length === 2 &&
    rencanaBackfill.every((r) => r.businessId === usahaA.id) &&
    !rencanaBackfill.some((r) => r.id === "tx-sudah-terkait") &&
    !migrasiSrc.includes("deleteDoc") &&
    baca("lib/profilUsaha.ts").includes("cekProdukTerkaitUsahaFirestore")
);

// --- TES FASE 2: ISOLASI OPERASIONAL, INTEGRASI ATOMIK, MIGRASI BERTAHAP & KEAMANAN ---
const contohMultiBiz = [
  { id: "1", businessId: usahaA.id },
  { id: "2", businessId: usahaB.id },
  { id: "3" },
];
ok(
  "Tes 9 (Isolasi Filter 6 Modul Operasional): hanya data milik usaha aktif yang lolos & null selalu kosong",
  filterKasByUsaha(contohMultiBiz, usahaA.id).map((x) => x.id).join(",") === "1" &&
    filterNotaByUsaha(contohMultiBiz, usahaB.id).map((x) => x.id).join(",") === "2" &&
    filterStokByUsaha(contohMultiBiz, usahaA.id).length === 1 &&
    filterUtangByUsaha(contohMultiBiz, usahaB.id).length === 1 &&
    filterKatalogByUsaha(contohMultiBiz, usahaA.id).length === 1 &&
    filterResepByUsaha(contohMultiBiz, usahaB.id).length === 1 &&
    filterKasByUsaha(contohMultiBiz, null).length === 0 &&
    filterNotaByUsaha(contohMultiBiz, undefined).length === 0
);

const rencanaLunasTempo = rencanakanIntegrasiNota({
  items: [{ nama: "Kopi", qty: 2, harga: 25000, inventoryItemId: "inv-1" }],
  discountAmount: 0,
  shippingFee: 0,
  paidAmount: 50000,
  paymentMethod: "tempo",
  opsi: { catatKeBukuKas: true, buatPiutangOtomatis: true, potongStokOtomatis: true },
});
const rencanaDpStokKembar = rencanakanIntegrasiNota({
  items: [
    { nama: "Roti A", qty: 2, harga: 20000, inventoryItemId: "inv-1" },
    { nama: "Roti A Bonus", qty: 3, harga: 20000, inventoryItemId: "inv-1" },
    { nama: "Kopi B", qty: 1, harga: 15000, inventoryItemId: "inv-2" },
  ],
  discountAmount: 15000,
  shippingFee: 0,
  paidAmount: 40000,
  paymentMethod: "transfer",
  opsi: { catatKeBukuKas: true, buatPiutangOtomatis: true, potongStokOtomatis: true },
});
const rencanaIdempoten = rencanakanIntegrasiNota({
  items: [{ nama: "Roti A", qty: 2, harga: 20000, inventoryItemId: "inv-1" }],
  discountAmount: 0,
  shippingFee: 0,
  paidAmount: 20000,
  paymentMethod: "tunai",
  existingInvoice: {
    linkedTransactionId: "tx-existing",
    linkedDebtId: "debt-existing",
    stockDeducted: true,
  },
  opsi: { catatKeBukuKas: true, buatPiutangOtomatis: true, potongStokOtomatis: true },
});
const mapKebutuhan = new Map(
  rencanaDpStokKembar.kebutuhanStok.map((k) => [k.inventoryItemId, k.qty])
);
ok(
  "Tes 10 (Integrasi Nota Atomik): tempo->lainnya, DP kas+piutang, agregasi stok kembar, dan idempotensi saat edit",
  rencanaLunasTempo.perluBuatKas &&
    rencanaLunasTempo.metodeKas === "lainnya" &&
    !rencanaLunasTempo.perluBuatPiutang &&
    rencanaDpStokKembar.nominalKasMasuk === 40000 &&
    rencanaDpStokKembar.metodeKas === "transfer" &&
    rencanaDpStokKembar.perluBuatKas &&
    rencanaDpStokKembar.nominalPiutang === 60000 &&
    rencanaDpStokKembar.perluBuatPiutang &&
    mapKebutuhan.get("inv-1") === 5 &&
    mapKebutuhan.get("inv-2") === 1 &&
    !rencanaIdempoten.perluBuatKas &&
    !rencanaIdempoten.perluBuatPiutang &&
    !rencanaIdempoten.perluPotongStok &&
    rencanaIdempoten.kebutuhanStok.length === 0
);

const itemNotaLinked = dariProdukKeItemNota(semuaProdukContoh[0], 2, "inv-linked-1");
ok(
  "Tes 11 (Proteksi HPP Katalog Publik & Tautan Master): Katalog tidak menyimpan/menampilkan HPP dan masterProductId terjaga",
  !("hpp" in katalogDariProduk) &&
    itemNotaLinked.masterProductId === "prod-a1" &&
    itemNotaLinked.inventoryItemId === "inv-linked-1" &&
    stokDariProduk.masterProductId === "prod-a1" &&
    katalogDariProduk.masterProductId === "prod-a1" &&
    !baca("components/EtalasePublikClient.tsx").includes("hpp") &&
    !baca("app/toko/[slug]/page.tsx").includes("hpp") &&
    !baca("lib/katalog.ts").includes("hpp:")
);

const auditAdaLegacy = [
  {
    collectionName: "transactions" as const,
    totalSampled: 5,
    tanpaBusinessId: 3,
    sudahPunyaBusinessId: 2,
  },
];
const auditBersih = [
  {
    collectionName: "transactions" as const,
    totalSampled: 5,
    tanpaBusinessId: 0,
    sudahPunyaBusinessId: 5,
  },
];
ok(
  "Tes 12 (Migrasi Bertahap & Security Rules Fase 2): multi-usaha wajib konfirmasi manual, blueprint & rules B05-B10 lengkap",
  evaluasiKesiapanMigrasi(auditAdaLegacy, 0).statusKesiapan === "perlu_profil_usaha" &&
    evaluasiKesiapanMigrasi(auditAdaLegacy, 1).statusKesiapan === "siap_satu_usaha" &&
    evaluasiKesiapanMigrasi(auditAdaLegacy, 2).statusKesiapan === "perlu_konfirmasi_manual" &&
    evaluasiKesiapanMigrasi(auditBersih, 2).statusKesiapan === "bersih" &&
    "MigrationLog" in blueprint.entities &&
    rulesSrc.includes("match /migrationLogs/{logId}") &&
    rulesSrc.includes("function isOwnedBusiness(businessId)") &&
    rulesSrc.includes("function isUnsetOrSameBusinessId()") &&
    rulesSrc.includes("function isBackfillBusinessIdOnly()") &&
    ["B05", "B06", "B07", "B08", "B09", "B10"].every((id) =>
      dirtyDozenCases.some((c) => c.id === id)
    )
);

// --- TES CUANKIT 3.0: REDESAIN DASHBOARD UTAMA & NAVIGASI BERBASIS AKTIVITAS ---
const sampelTxDash = [
  {
    id: "tx-1",
    ownerId: "u1",
    businessId: usahaA.id,
    type: "masuk" as const,
    amount: 250000,
    category: "Penjualan Harian",
    date: "2026-12-08",
    paymentMethod: "tunai" as const,
    description: "Penjualan es teh",
  },
  {
    id: "tx-2",
    ownerId: "u1",
    businessId: usahaA.id,
    type: "keluar" as const,
    amount: 90000,
    category: "Bahan Baku & Stok",
    date: "2026-12-08",
    paymentMethod: "tunai" as const,
    description: "Beli gula dan es",
  },
  {
    id: "tx-3",
    ownerId: "u1",
    businessId: usahaA.id,
    type: "masuk" as const,
    amount: 400000,
    category: "Penjualan Harian",
    date: "2026-12-02",
    paymentMethod: "transfer" as const,
    description: "Pesanan acara",
  },
];

const sampelTxDash7Hari = [
  ...sampelTxDash,
  {
    id: "tx-4-lama",
    ownerId: "u1",
    businessId: usahaA.id,
    type: "masuk" as const,
    amount: 999000,
    category: "Penjualan Harian",
    date: "2026-11-30",
    paymentMethod: "tunai" as const,
    description: "Transaksi bulan sebelumnya",
  },
];
const ringHariIni = hitungRingkasanUsahaDashboard(sampelTxDash7Hari, "hari_ini", "2026-12-08");
const ring7Hari = hitungRingkasanUsahaDashboard(sampelTxDash7Hari, "7_hari", "2026-12-08");
const ringBulanIni = hitungRingkasanUsahaDashboard(sampelTxDash7Hari, "bulan_ini", "2026-12-08");

ok(
  "Tes 13 (Dashboard 3.0 Ringkasan & Informasi): periode Hari Ini, 7 Hari Terakhir, Bulan Ini akurat, tidak menyebut laba bersih semu, & tanpa filler",
  ringHariIni.totalPemasukan === 250000 &&
    ringHariIni.totalPengeluaran === 90000 &&
    ringHariIni.selisihKas === 160000 &&
    ringHariIni.jumlahTransaksi === 2 &&
    ring7Hari.totalPemasukan === 650000 &&
    ring7Hari.totalPengeluaran === 90000 &&
    ring7Hari.jumlahTransaksi === 3 &&
    ring7Hari.labelPeriode === "7 Hari Terakhir" &&
    ringBulanIni.totalPemasukan === 650000 &&
    ringBulanIni.totalPengeluaran === 90000 &&
    ringBulanIni.selisihKas === 560000 &&
    ringBulanIni.jumlahTransaksi === 3 &&
    !ringHariIni.labelSelisih.toLowerCase().includes("laba bersih") &&
    ringHariIni.penjelasanSelisih.includes("Bukan laba bersih penuh") &&
    susunInformasiUsahaDashboard({
      productsCount: 1,
      activeProductsCount: 1,
      products: [
        {
          id: "p-lengkap",
          ownerId: "u1",
          businessId: usahaA.id,
          name: "Es Teh Manis",
          category: "Minuman",
          unit: "cup",
          sku: "ETM-1",
          hpp: 2000,
          sellPrice: 5000,
          notes: "",
          isActive: true,
        },
      ],
      inventory: [],
      debts: [],
      isProActive: true,
      hariIni: "2026-12-08",
    }).length === 0 &&
    susunInformasiUsahaDashboard({
      productsCount: 2,
      activeProductsCount: 2,
      products: [
        {
          id: "p-belum-lengkap",
          ownerId: "u1",
          businessId: usahaA.id,
          name: "Kopi Susu",
          category: "Minuman",
          unit: "cup",
          sku: "KS-1",
          hpp: 0,
          sellPrice: 0,
          notes: "",
          isActive: true,
        },
      ],
      inventory: [
        {
          id: "i1",
          ownerId: "u1",
          businessId: usahaA.id,
          name: "Cup Plastik",
          sku: "CP-1",
          unit: "pcs",
          category: "Kemasan",
          costPrice: 300,
          sellPrice: 0,
          stock: 3,
          minStock: 10,
        },
      ],
      debts: [
        {
          id: "d1",
          ownerId: "u1",
          businessId: usahaA.id,
          type: "piutang",
          partyName: "Bu Ani",
          partyPhone: "",
          totalAmount: 100000,
          paidAmount: 0,
          remainingAmount: 100000,
          transactionDate: "2026-12-01",
          dueDate: "2026-12-05",
          status: "belum_lunas",
          note: "",
        },
      ],
      isProActive: true,
      hariIni: "2026-12-08",
    }).length === 3
);

const rekGratis = pilihRekomendasiAcademyDashboard({
  effectivePlan: "gratis",
  hasBusiness: false,
  hasProducts: false,
  hasTransactions: false,
});
const rekProAktif = pilihRekomendasiAcademyDashboard({
  effectivePlan: "premium",
  hasBusiness: true,
  hasProducts: true,
  hasTransactions: true,
});
const dashSrc = baca("components/BerandaDashboard.tsx");
const grupJudul = KELOMPOK_NAVIGASI_CUANKIT.map((g) => g.judul);
const semuaRuteNavValid = KELOMPOK_NAVIGASI_CUANKIT.flatMap((g) => g.items).every((it) => {
  const path = it.href.split("#")[0];
  return path === "/" || existsSync(`app${path}/page.tsx`);
});

ok(
  "Tes 14 (Navigasi Aktivitas, Onboarding & Rekomendasi Academy): 6 grup aktivitas valid, aksi cepat, & tanpa koleksi ganda",
  grupJudul.join("|") === "Ringkasan|Penjualan|Keuangan|Produk dan Stok|Laporan|Belajar" &&
    semuaRuteNavValid &&
    rekGratis.tier === "gratis" &&
    rekProAktif.href.startsWith("/academy/belajar/") &&
    existsSync("app/academy/belajar/[lessonId]/page.tsx") &&
    dashSrc.includes("Catat Penjualan") &&
    dashSrc.includes("Catat Pengeluaran") &&
    dashSrc.includes("Tambah Produk") &&
    dashSrc.includes("/buku-kas?jenis=masuk") &&
    dashSrc.includes("/buku-kas?jenis=keluar") &&
    dashSrc.includes("/produk?tambah=1") &&
    baca("components/BukuKasHarian.tsx").includes('params.get("jenis")') &&
    baca("components/ProdukUsahaManager.tsx").includes('params.get("tambah")') &&
    !dashSrc.includes("const sapaanWaktu = tentukanSapaanWaktu()") &&
    !dashSrc.includes("const tanggalHariIni = tanggalHariIniISO()") &&
    dashSrc.includes('useState("Halo")')
);

// --- TES 15: AUDIT PERBAIKAN PERMISSION-DENIED KUIS ACADEMY & SINKRONISASI RULES ---
const draftRulesSrc = baca("DRAFT_firestore.rules");
const lessonClientSrc = baca("components/AcademyLessonClient.tsx");
const quizStateGetBlockMatch = rulesSrc.match(/match \/academyQuizStates\/\{stateId\}[\s\S]*?allow list:/);
const quizStateGetBlock = quizStateGetBlockMatch ? quizStateGetBlockMatch[0] : "";
const identitasKosong = sanitasiIdentitasPeserta("   ", "");
const identitasPanjang = sanitasiIdentitasPeserta("a".repeat(200) + "@cuankit.id", "B".repeat(150));

ok(
  "Tes 15 (Perbaikan Bug Kuis Academy): academyQuizStates allow get aman saat resource == null, DRAFT sinkron, sanitasi identitas, & error UI bersih",
  rulesSrc === draftRulesSrc &&
    quizStateGetBlock.includes("resource == null") &&
    quizStateGetBlock.includes("isValidId(request.auth.uid)") &&
    quizStateGetBlock.includes("stateId.matches('^' + request.auth.uid + '__[a-zA-Z0-9_\\\\-]+$')") &&
    quizStateGetBlock.includes("resource != null && existing().ownerId == request.auth.uid") &&
    ["A06", "A07", "A08"].every((id) => dirtyDozenCases.some((c) => c.id === id)) &&
    identitasKosong.safeEmail === "pengguna@cuankit.id" &&
    identitasKosong.safeName === "Peserta CuanKit" &&
    identitasPanjang.safeEmail.length <= 160 &&
    identitasPanjang.safeName.length <= 100 &&
    academySrc.includes("handleFirestoreError(err, OperationType.GET, statePath)") &&
    academySrc.includes("handleFirestoreError(err, OperationType.WRITE, statePath)") &&
    lessonClientSrc.includes('code.includes("permission-denied") && lesson.tier === "pro"') &&
    lessonClientSrc.includes("formatPesanErrorAcademy(")
);

// --- TES 16: REDESAIN SERTIFIKAT CUANKIT ACADEMY (A4 LANDSCAPE, LOGO RESMI, QR & PRINT) ---
const certClientSrc = baca("components/AcademyCertificateClient.tsx");
const certPageSrc = baca("app/academy/sertifikat/[certNumber]/page.tsx");
const twConfigSrc = baca("tailwind.config.ts");

ok(
  "Tes 16 (Redesain Sertifikat CuanKit Academy): logo resmi /logo-mark.png, palet hijau-gading-emas, A4 landscape PDF/cetak, & verifikasi utuh",
  certClientSrc.includes('src="/logo-mark.png"') &&
    existsSync("public/logo-mark.png") &&
    certClientSrc.includes("CUANKIT ACADEMY") &&
    certClientSrc.includes("SERTIFIKAT PENYELESAIAN PEMBELAJARAN") &&
    certClientSrc.includes("SERTIFIKAT") &&
    certClientSrc.includes("Diberikan kepada") &&
    certClientSrc.includes("cert.recipientName") &&
    certClientSrc.includes("cert.programTitle") &&
    certClientSrc.includes("cert.certNumber") &&
    certClientSrc.includes("#14532D") &&
    certClientSrc.includes("#FBF8F0") &&
    certClientSrc.includes("CuanKit Academy") &&
    certClientSrc.includes("muatSertifikatByNomor(certNumber)") &&
    certClientSrc.includes("/academy/sertifikat/${certNumber}") &&
    certClientSrc.includes("QRCode.toDataURL") &&
    certClientSrc.includes('orientation: "landscape"') &&
    certClientSrc.includes('format: "a4"') &&
    certClientSrc.includes("size: A4 landscape;") &&
    certClientSrc.includes("aspect-[297/210]") &&
    certPageSrc.includes("print:p-0") &&
    twConfigSrc.includes("serif:") &&
    baca("components/Header.tsx").includes("print:hidden") &&
    baca("components/AppSidebar.tsx").includes("print:hidden") &&
    baca("components/Footer.tsx").includes("print:hidden") &&
    baca("components/MobileNav.tsx").includes("print:hidden")
);

// --- TES 17: CUANKIT 3.0 ONBOARDING PERSISTEN, LEGACY PROTECTION, KONDISI DASHBOARD, & MENU BANTUAN ---
const onbSrc = baca("components/OnboardingPanduan.tsx");
const bantuanSrc = baca("app/bantuan/page.tsx");
const daftarRekGratis = pilihDaftarRekomendasiAcademyDashboard({
  effectivePlan: "gratis",
  hasBusiness: true,
  hasProducts: false,
  hasTransactions: false,
  maxItems: 2,
});
const daftarRekPro = pilihDaftarRekomendasiAcademyDashboard({
  effectivePlan: "premium",
  hasBusiness: true,
  hasProducts: true,
  hasTransactions: true,
  maxItems: 2,
});

ok(
  "Tes 17 (CuanKit 3.0 Onboarding, Kondisi Dashboard & Bantuan): onboarding baru/in_progress/skip/selesai, pengguna lama aman, & rekomendasi 1-2 materi",
  // 1. Pengguna baru belum ada usaha -> tampil onboarding
  apakahHarusTampilOnboarding({
    onboardingStatus: "not_started",
    businessesCount: 0,
    legacyBusinessName: "",
  }) === true &&
    // 2. Setelah Langkah 2 membuat usaha saat masih in_progress -> lanjut Langkah 3-5
    apakahHarusTampilOnboarding({
      onboardingStatus: "in_progress",
      businessesCount: 1,
      legacyBusinessName: "",
    }) === true &&
    // 3. Skip & Completed tetap tersimpan (tidak muncul lagi saat login ulang)
    apakahHarusTampilOnboarding({
      onboardingStatus: "skipped",
      businessesCount: 0,
      legacyBusinessName: "",
    }) === false &&
    apakahHarusTampilOnboarding({
      onboardingStatus: "completed",
      businessesCount: 1,
      legacyBusinessName: "",
    }) === false &&
    // 4. Pengguna lama (onboardingStatus undefined atau sudah punya usaha/nama usaha lama) tidak dipaksa onboarding
    apakahPenggunaLama({
      onboardingStatus: undefined,
      businessesCount: 1,
      legacyBusinessName: "",
    }) === true &&
    apakahHarusTampilOnboarding({
      onboardingStatus: undefined,
      businessesCount: 1,
      legacyBusinessName: "",
    }) === false &&
    apakahHarusTampilOnboarding({
      onboardingStatus: undefined,
      businessesCount: 0,
      legacyBusinessName: "Warung Lama",
    }) === false &&
    // 5. Dapat dibuka ulang kapan saja dari menu Bantuan (?panduan=1)
    apakahHarusTampilOnboarding({
      onboardingStatus: "completed",
      businessesCount: 1,
      legacyBusinessName: "",
      forceOpen: true,
    }) === true &&
    // 6. Kondisi operasional 4 state
    tentukanKondisiOperasionalDashboard({ hasBusiness: false, hasProducts: false, hasTransactions: false }) === "belum_ada_usaha" &&
    tentukanKondisiOperasionalDashboard({ hasBusiness: true, hasProducts: false, hasTransactions: false }) === "usaha_tanpa_produk_transaksi" &&
    tentukanKondisiOperasionalDashboard({ hasBusiness: true, hasProducts: true, hasTransactions: false }) === "usaha_ada_produk_tanpa_transaksi" &&
    tentukanKondisiOperasionalDashboard({ hasBusiness: true, hasProducts: true, hasTransactions: true }) === "operasional_aktif" &&
    // 7. Pergeseran tanggal 7 hari terakhir aman lintas bulan
    geserTanggalISO("2026-12-02", -6) === "2026-11-26" &&
    // 8. Rekomendasi Academy 1-2 materi & bebas paywall untuk Gratis
    daftarRekGratis.length === 2 &&
    daftarRekGratis.every((r) => r.tier === "gratis") &&
    daftarRekPro.length === 2 &&
    // 9. File UI, Blueprint, & Rules sinkron
    onbSrc.includes("Selamat datang di CuanKit!") &&
    onbSrc.includes("Mulai Sekarang") &&
    onbSrc.includes("Nanti Saja") &&
    onbSrc.includes("Selesai &amp; Masuk Dashboard") &&
    bantuanSrc.includes("/?panduan=1") &&
    providerSrc.includes("simpanStatusOnboarding") &&
    "onboardingStatus" in blueprint.entities.UserProfile.properties &&
    rulesSrc === draftRulesSrc &&
    rulesSrc.includes("'onboardingStatus'")
);

// --- TES 18: RESTRUKTURISASI PENGHAPUSAN TOKO TEMPLATE & PRODUK DIGITAL ---
const checkoutRouteSrc = baca("app/api/pembayaran/checkout/route.ts");
const alatPageSrc = baca("app/alat/page.tsx");
const footerSrc = baca("components/Footer.tsx");
const paketClientSrc = baca("components/PaketLanggananClient.tsx");
const sitemapSrc = baca("app/sitemap.ts");
const navItemsSemua = KELOMPOK_NAVIGASI_CUANKIT.flatMap((g) => g.items);

ok(
  "Tes 18 (Restrukturisasi CuanKit Tools & Academy): toko produk digital terhapus bersih, checkout khusus Pro terjaga, & tanpa tautan rusak",
  !existsSync("app/produk-digital/page.tsx") &&
    !existsSync("components/ProdukDigitalClient.tsx") &&
    !existsSync("lib/produkDigital.ts") &&
    !navItemsSemua.some((it) => it.href.includes("produk-digital")) &&
    !alatPageSrc.includes("/produk-digital") &&
    !footerSrc.includes("/produk-digital") &&
    !paketClientSrc.includes("/produk-digital") &&
    !sitemapSrc.includes("/produk-digital") &&
    !baca("public/manifest.webmanifest").includes("/produk-digital") &&
    !checkoutRouteSrc.includes("produkDigital") &&
    !checkoutRouteSrc.includes('itemTipe === "produk"') &&
    checkoutRouteSrc.includes('itemTipe === "pro"') &&
    footerSrc.includes("Platform Belajar dan Mengelola Usaha") &&
    baca("app/layout.tsx").includes("Platform Belajar dan Mengelola Usaha") &&
    existsSync("app/produk/page.tsx") &&
    existsSync("app/katalog/page.tsx") &&
    existsSync("app/academy/page.tsx") &&
    existsSync("app/template-usaha/page.tsx")
);

console.log(gagal === 0 ? "\nSEMUA TES LULUS" : `\n${gagal} TES GAGAL`);
process.exit(gagal ? 1 : 0);


