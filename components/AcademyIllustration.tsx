import type { AcademyIllustrationKey } from "@/lib/academy";

export default function AcademyIllustration({
  illustrationKey,
  title,
  caption,
}: {
  illustrationKey: AcademyIllustrationKey | string;
  title: string;
  caption: string;
}) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-ink/10 bg-paper">
      <div className="border-b border-ink/10 bg-surface px-4 py-2.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-forest-dark">
          Ilustrasi Konsep · {title}
        </p>
      </div>
      <div className="flex items-center justify-center p-4 sm:p-6">
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={title}
          className="h-auto w-full max-w-xl"
        >
          <rect width="640" height="220" rx="14" fill="#FFFFFF" stroke="#E2E8F0" />

          {illustrationKey === "capital-split" ? (
            <g>
              <rect x="40" y="38" width="270" height="144" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
              <text x="58" y="66" fontSize="13" fontWeight="700" fill="#0F172A">Alokasi Modal Awal Ideal</text>
              <rect x="58" y="84" width="234" height="24" rx="6" fill="#E2E8F0" />
              <rect x="58" y="84" width="117" height="24" rx="6" fill="#14532D" />
              <rect x="175" y="84" width="70" height="24" fill="#16A34A" />
              <rect x="245" y="84" width="47" height="24" rx="6" fill="#B45309" />
              <text x="64" y="130" fontSize="11" fontWeight="600" fill="#14532D">50% Alat Inti</text>
              <text x="150" y="130" fontSize="11" fontWeight="600" fill="#15803D">30% Bahan</text>
              <text x="225" y="130" fontSize="11" fontWeight="600" fill="#B45309">20% Cadangan</text>
              <text x="58" y="158" fontSize="11" fill="#64748B">Usaha tetap jalan walau minggu 1 masih pelan</text>

              <rect x="340" y="38" width="260" height="144" rx="12" fill="#ECFDF5" stroke="#15803D" strokeOpacity="0.3" />
              <text x="358" y="68" fontSize="13" fontWeight="700" fill="#14532D">Contoh Modal Rp 2.000.000</text>
              <text x="358" y="96" fontSize="12" fill="#0F172A">• Alat kerja utama: Rp 850.000</text>
              <text x="358" y="120" fontSize="12" fill="#0F172A">• Bahan &amp; kemasan awal: Rp 700.000</text>
              <text x="358" y="144" fontSize="12" fontWeight="600" fill="#B45309">• Dana cadangan aman: Rp 450.000</text>
            </g>
          ) : illustrationKey === "hpp-breakdown" || illustrationKey === "margin-tuning" ? (
            <g>
              <rect x="34" y="54" width="150" height="90" rx="12" fill="#ECFDF5" stroke="#15803D" strokeOpacity="0.35" />
              <text x="109" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#14532D">Bahan Baku</text>
              <text x="109" y="110" textAnchor="middle" fontSize="11" fill="#64748B">Bahan utama &amp; bumbu</text>

              <text x="205" y="106" textAnchor="middle" fontSize="22" fontWeight="700" fill="#15803D">+</text>

              <rect x="226" y="54" width="150" height="90" rx="12" fill="#FFFBEB" stroke="#B45309" strokeOpacity="0.35" />
              <text x="301" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">Kemasan</text>
              <text x="301" y="110" textAnchor="middle" fontSize="11" fill="#64748B">Wadah, stiker &amp; sendok</text>

              <text x="397" y="106" textAnchor="middle" fontSize="22" fontWeight="700" fill="#15803D">+</text>

              <rect x="418" y="54" width="188" height="90" rx="12" fill="#F8FAFC" stroke="#94A3B8" />
              <text x="512" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">Energi &amp; Produksi</text>
              <text x="512" y="110" textAnchor="middle" fontSize="11" fill="#64748B">Gas, listrik, &amp; tenaga kerja</text>

              <rect x="130" y="162" width="380" height="36" rx="10" fill="#14532D" />
              <text x="320" y="185" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                Total Biaya Batch ÷ Unit Layak Jual = HPP Akurat
              </text>
            </g>
          ) : illustrationKey === "pricing-ladder" ? (
            <g>
              <rect x="46" y="138" width="548" height="44" rx="10" fill="#E2E8F0" />
              <text x="66" y="165" fontSize="13" fontWeight="700" fill="#0F172A">1. HPP Satuan (Batas Bawah Harga · Tidak Boleh Rugi)</text>
              <rect x="46" y="86" width="548" height="44" rx="10" fill="#ECFDF5" stroke="#15803D" strokeOpacity="0.4" />
              <text x="66" y="113" fontSize="13" fontWeight="700" fill="#14532D">2. Biaya Operasional &amp; Komisi (Sewa, Listrik, Promo)</text>
              <rect x="46" y="34" width="548" height="44" rx="10" fill="#14532D" />
              <text x="66" y="61" fontSize="13" fontWeight="700" fill="#FFFFFF">3. Margin Laba Bersih → Membentuk Harga Jual Sehat</text>
            </g>
          ) : illustrationKey === "cashflow-loop" || illustrationKey === "business-map" ? (
            <g>
              <rect x="34" y="56" width="164" height="106" rx="12" fill="#ECFDF5" stroke="#15803D" strokeOpacity="0.4" />
              <text x="116" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#14532D">Omzet Masuk</text>
              <text x="116" y="114" textAnchor="middle" fontSize="11" fill="#64748B">Tunai + Transfer + QRIS</text>
              <text x="116" y="134" textAnchor="middle" fontSize="11" fontWeight="600" fill="#15803D">Rp 400.000</text>

              <path d="M204 108 L234 108" stroke="#15803D" strokeWidth="2.5" />
              <polygon points="234,103 244,108 234,113" fill="#15803D" />

              <rect x="248" y="56" width="164" height="106" rx="12" fill="#FFFBEB" stroke="#B45309" strokeOpacity="0.4" />
              <text x="330" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">Potong Modal</text>
              <text x="330" y="114" textAnchor="middle" fontSize="11" fill="#64748B">Bahan + Kemasan + Rutin</text>
              <text x="330" y="134" textAnchor="middle" fontSize="11" fontWeight="600" fill="#B45309">- Rp 211.000</text>

              <path d="M418 108 L448 108" stroke="#15803D" strokeWidth="2.5" />
              <polygon points="448,103 458,108 448,113" fill="#15803D" />

              <rect x="462" y="56" width="144" height="106" rx="12" fill="#14532D" />
              <text x="534" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">Laba Bersih</text>
              <text x="534" y="114" textAnchor="middle" fontSize="11" fill="#BBF7D0">Aman dipakai</text>
              <text x="534" y="136" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">Rp 189.000</text>
            </g>
          ) : illustrationKey === "stock-alert" ? (
            <g>
              <rect x="44" y="42" width="552" height="136" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
              <text x="64" y="68" fontSize="13" fontWeight="700" fill="#0F172A">Zona Aman Pengendalian Stok (Prinsip 80/20 &amp; FIFO)</text>
              <rect x="64" y="88" width="160" height="66" rx="10" fill="#ECFDF5" stroke="#15803D" strokeOpacity="0.4" />
              <text x="144" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532D">Stok Aman</text>
              <text x="144" y="134" textAnchor="middle" fontSize="11" fill="#64748B">Barang terlaris siap jual</text>

              <rect x="240" y="88" width="160" height="66" rx="10" fill="#FFFBEB" stroke="#B45309" strokeOpacity="0.4" />
              <text x="320" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">Batas Minimum</text>
              <text x="320" y="134" textAnchor="middle" fontSize="11" fill="#64748B">Waktunya pesan ulang</text>

              <rect x="416" y="88" width="160" height="66" rx="10" fill="#FEF2F2" stroke="#DC2626" strokeOpacity="0.4" />
              <text x="496" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#DC2626">Stok Mengendap</text>
              <text x="496" y="134" textAnchor="middle" fontSize="11" fill="#64748B">Cairkan lewat bundling</text>
            </g>
          ) : (
            <g>
              <rect x="38" y="48" width="170" height="122" rx="12" fill="#ECFDF5" stroke="#15803D" strokeOpacity="0.35" />
              <text x="123" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#14532D">1. Kenali Masalah</text>
              <text x="123" y="112" textAnchor="middle" fontSize="11" fill="#64748B">Kebutuhan nyata pembeli</text>
              <text x="123" y="132" textAnchor="middle" fontSize="11" fill="#64748B">&amp; daya beli sekitar</text>

              <path d="M214 109 L232 109" stroke="#15803D" strokeWidth="2.5" />
              <polygon points="232,104 240,109 232,114" fill="#15803D" />

              <rect x="244" y="48" width="170" height="122" rx="12" fill="#F8FAFC" stroke="#94A3B8" />
              <text x="329" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">2. Uji &amp; Catat Rapi</text>
              <text x="329" y="112" textAnchor="middle" fontSize="11" fill="#64748B">Hitung HPP, stok, &amp; nota</text>
              <text x="329" y="132" textAnchor="middle" fontSize="11" fill="#64748B">secara konsisten</text>

              <path d="M420 109 L438 109" stroke="#15803D" strokeWidth="2.5" />
              <polygon points="438,104 446,109 438,114" fill="#15803D" />

              <rect x="450" y="48" width="154" height="122" rx="12" fill="#14532D" />
              <text x="527" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">3. Tumbuh Stabil</text>
              <text x="527" y="112" textAnchor="middle" fontSize="11" fill="#BBF7D0">Repeat order &amp; ekspansi</text>
              <text x="527" y="132" textAnchor="middle" fontSize="11" fill="#BBF7D0">berbasis data nyata</text>
            </g>
          )}
        </svg>
      </div>
      <figcaption className="border-t border-ink/10 bg-surface px-4 py-3 font-body text-xs leading-relaxed text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
