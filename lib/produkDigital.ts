import { formatRupiah } from "@/lib/hitung";
import { mailtoKontak } from "@/lib/situs";

export type KategoriProdukDigital = "template" | "panduan" | "paket";

export interface ProdukDigitalItem {
  id: string;
  kategori: KategoriProdukDigital;
  kategoriLabel: string;
  nama: string;
  ringkas: string;
  harga: number;
  hargaCoret?: number;
  format: string;
  isiPaket: string[];
  cocokUntuk: string;
}

export const DAFTAR_PRODUK_DIGITAL: ProdukDigitalItem[] = [
  {
    id: "template-hpp-umkm",
    kategori: "template",
    kategoriLabel: "Template Spreadsheet",
    nama: "Template HPP & Penentu Harga Jual UMKM",
    ringkas:
      "File Excel & Google Sheets siap pakai untuk menghitung HPP multi-menu, margin kotor, dan simulasi harga jual.",
    harga: 39000,
    hargaCoret: 59000,
    format: "Excel (.xlsx) + Google Sheets",
    isiPaket: [
      "Sheet kalkulasi bahan baku, tenaga kerja, & overhead otomatis",
      "Simulasi harga jual offline vs marketplace (potongan admin)",
      "Kalkulator BEP & target penjualan harian terintegrasi",
      "Contoh studi kasus kuliner, minuman, dan dagang eceran",
    ],
    cocokUntuk: "Usaha kuliner, minuman, kue rumahan, dan reseller",
  },
  {
    id: "template-pembukuan-kas",
    kategori: "template",
    kategoriLabel: "Template Pembukuan",
    nama: "Template Pembukuan Kas, Stok & Laba Rugi",
    ringkas:
      "Sistem pembukuan usaha praktis untuk mencatat arus kas harian, rekap bulanan, stok masuk/keluar, dan utang-piutang.",
    harga: 49000,
    hargaCoret: 75000,
    format: "Excel (.xlsx) + Google Sheets",
    isiPaket: [
      "Jurnal kas masuk & keluar dengan ringkasan bulanan otomatis",
      "Laporan laba rugi sederhana siap baca pemilik usaha",
      "Kartu pantau stok barang & batas stok menipis",
      "Daftar tagihan piutang pelanggan & jatuh tempo utang",
    ],
    cocokUntuk: "Warung, toko kelontong, konveksi, dan jasa rutin",
  },
  {
    id: "bundel-panduan-umkm",
    kategori: "paket",
    kategoriLabel: "Paket Hemat (2 Template + E-Book)",
    nama: "Paket Lengkap Kit Keuangan & Panduan Usaha UMKM",
    ringkas:
      "Gabungan Template HPP + Template Pembukuan Kas lengkap dengan E-Book Panduan Praktis Keuangan & Penetapan Harga.",
    harga: 79000,
    hargaCoret: 117000,
    format: "PDF E-Book + 2 File Excel/Sheets",
    isiPaket: [
      "Semua file Template HPP & Harga Jual UMKM",
      "Semua file Template Pembukuan Kas, Stok & Laba Rugi",
      "E-Book Panduan Strategi Harga, BEP, & Kontrol Biaya UMKM",
      "Checklist SOP tutup kas harian & evaluasi profit bulanan",
    ],
    cocokUntuk: "Pelaku UMKM yang ingin sistem hitung & pembukuan langsung rapi",
  },
];

export function cariProdukDigital(id: string): ProdukDigitalItem | undefined {
  return DAFTAR_PRODUK_DIGITAL.find((p) => p.id === id);
}

export function tautanPesanProdukDigital(
  produk: ProdukDigitalItem,
  metode: string,
  emailPembeli?: string
): string {
  const subjek = `Pemesanan Produk Digital: ${produk.nama}`;
  const baris = [
    `Halo tim CuanKit,`,
    ``,
    `Saya ingin memesan produk digital berikut:`,
    `- Produk: ${produk.nama}`,
    `- Harga: ${formatRupiah(produk.harga)}`,
    `- Preferensi pembayaran: ${metode}`,
    emailPembeli ? `- Email pengiriman file: ${emailPembeli}` : `- Email pengiriman file: (isi email Anda)`,
    ``,
    `Mohon kirimkan detail tagihan/QRIS resmi untuk proses aktivasi.`,
  ].join("\n");

  return `${mailtoKontak(subjek)}&body=${encodeURIComponent(baris)}`;
}
