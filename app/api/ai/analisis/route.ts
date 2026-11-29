import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import type {
  HasilAnalisisAI,
  RingkasanDataUsahaInput,
} from "@/lib/analisisAI";

type StatusCache = {
  checkedAt: number;
  available: boolean;
  reason?: string;
};

const CACHE_TTL_MS = 60_000;
let cachedStatus: StatusCache | null = null;

function buatKlienGemini(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY?.trim(),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function petakanErrorGemini(msg: string): { status: number; message: string } {
  if (
    msg.includes("403") ||
    msg.includes("PERMISSION_DENIED") ||
    msg.includes("API_KEY_INVALID") ||
    msg.includes("API key not valid")
  ) {
    return {
      status: 403,
      message:
        "Kunci API Gemini (GEMINI_API_KEY) belum valid atau belum diaktifkan. Periksa panel Settings > Secrets.",
    };
  }
  if (msg.includes("404") || msg.includes("NOT_FOUND")) {
    return {
      status: 502,
      message:
        "Model Gemini tidak ditemukan atau belum tersedia pada proyek API ini.",
    };
  }
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Batas kuota permintaan layanan AI sementara tercapai. Tunggu beberapa saat lalu coba lagi.",
    };
  }
  return {
    status: 502,
    message:
      "Layanan Gemini AI sedang tidak dapat dihubungi. Periksa koneksi atau coba beberapa saat lagi.",
  };
}

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      available: false,
      reason:
        "Kunci layanan AI (GEMINI_API_KEY) belum dikonfigurasi di Settings > Secrets.",
    });
  }

  const now = Date.now();
  if (cachedStatus && now - cachedStatus.checkedAt < CACHE_TTL_MS) {
    return NextResponse.json({
      available: cachedStatus.available,
      reason: cachedStatus.reason,
    });
  }

  try {
    const ai = buatKlienGemini();
    await ai.models.get({ model: "gemini-4-hydrogen" });
    cachedStatus = { checkedAt: now, available: true };
    return NextResponse.json({ available: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const mapped = petakanErrorGemini(msg);
    cachedStatus = {
      checkedAt: now,
      available: false,
      reason: mapped.message,
    };
    return NextResponse.json({
      available: false,
      reason: mapped.message,
    });
  }
}

function validasiInputRingkasan(body: unknown): RingkasanDataUsahaInput {
  if (!body || typeof body !== "object") {
    throw new Error("Data ringkasan usaha tidak valid.");
  }
  const b = body as Partial<RingkasanDataUsahaInput>;

  const totalPemasukan = Math.max(0, Number(b.totalPemasukan) || 0);
  const totalPengeluaran = Math.max(0, Number(b.totalPengeluaran) || 0);
  const produkUnggulan = Array.isArray(b.produkUnggulan)
    ? b.produkUnggulan.slice(0, 12)
    : [];
  const totalPiutangAktif = Math.max(0, Number(b.totalPiutangAktif) || 0);
  const totalUtangAktif = Math.max(0, Number(b.totalUtangAktif) || 0);
  const nilaiModalStok = Math.max(0, Number(b.nilaiModalStok) || 0);

  const adaAngka =
    totalPemasukan > 0 ||
    totalPengeluaran > 0 ||
    produkUnggulan.length > 0 ||
    totalPiutangAktif > 0 ||
    totalUtangAktif > 0 ||
    nilaiModalStok > 0;

  if (!adaAngka) {
    throw new Error(
      "Belum ada angka pemasukan, pengeluaran, stok, atau produk untuk dianalisis. Catat data terlebih dahulu atau isi ringkasan manual."
    );
  }

  return {
    namaUsaha: String(b.namaUsaha || "Usaha UMKM").slice(0, 120),
    periodeLabel: String(b.periodeLabel || "Periode Aktif").slice(0, 80),
    totalPemasukan,
    totalPengeluaran,
    saldoBersih: totalPemasukan - totalPengeluaran,
    jumlahTransaksi: Math.max(0, Number(b.jumlahTransaksi) || 0),
    kategoriPemasukanTerbesar: Array.isArray(b.kategoriPemasukanTerbesar)
      ? b.kategoriPemasukanTerbesar.slice(0, 8)
      : [],
    kategoriPengeluaranTerbesar: Array.isArray(b.kategoriPengeluaranTerbesar)
      ? b.kategoriPengeluaranTerbesar.slice(0, 8)
      : [],
    produkUnggulan,
    totalPiutangAktif,
    totalUtangAktif,
    jumlahStokMenipis: Math.max(0, Number(b.jumlahStokMenipis) || 0),
    nilaiModalStok,
    catatanTambahan: String(b.catatanTambahan || "").slice(0, 500),
  };
}

export async function POST(req: NextRequest) {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "Kunci layanan AI server belum dikonfigurasi. Periksa panel Settings > Secrets untuk GEMINI_API_KEY.",
      },
      { status: 503 }
    );
  }

  let dataUsaha: RingkasanDataUsahaInput;
  try {
    const body = await req.json();
    dataUsaha = validasiInputRingkasan(body);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Data masukan tidak dapat diproses.",
      },
      { status: 400 }
    );
  }

  const prompt = `Analisis data usaha UMKM berikut secara objektif, praktis, dan menggunakan bahasa Indonesia sehari-hari yang mudah dipahami pemilik warung/UMKM.

DATA USAHA NYATA (JANGAN MENGARANG ANGKA BARU DI LUAR DATA INI):
${JSON.stringify(dataUsaha, null, 2)}

Aturan analisis:
1. Jika salah satu bagian data kosong (misalnya daftar produk kosong atau utang-piutang nol), sampaikan apa adanya tanpa mengarang angka.
2. Hitung rasio dan soroti temuan paling penting untuk kesehatan arus kas, biaya terbesar, dan produk paling menguntungkan.
3. Berikan 3 sampai 5 rekomendasi tindakan konkret yang realistis dilakukan minggu ini oleh pemilik UMKM.
4. Gunakan format Rupiah Indonesia (contoh: Rp 1.500.000).`;

  try {
    const ai = buatKlienGemini();
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          "Anda adalah penasihat keuangan dan operasional UMKM Indonesia di CuanKit.id. Berikan analisis yang jujur berdasarkan angka nyata, hangat, jelas, bebas jargon rumit, dan langsung bisa dipraktikkan.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ringkasanEksekutif: {
              type: Type.STRING,
              description:
                "Ringkasan kondisi usaha secara menyeluruh dalam 2-3 kalimat sederhana.",
            },
            kesehatanKeuangan: {
              type: Type.STRING,
              enum: ["sehat", "perlu_perhatian", "kritis"],
              description: "Penilaian kondisi kesehatan keuangan usaha saat ini.",
            },
            analisisArusKas: {
              type: Type.STRING,
              description:
                "Analisis pemasukan, pengeluaran, selisih bersih, serta piutang/utang jika ada.",
            },
            analisisProdukTeruntung: {
              type: Type.STRING,
              description:
                "Identifikasi produk paling menguntungkan atau memiliki margin terbaik dari data produk/stok.",
            },
            analisisBiayaUsaha: {
              type: Type.STRING,
              description:
                "Analisis pos biaya usaha terbesar dan potensi penghematan biaya.",
            },
            rekomendasiAksi: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  judul: { type: Type.STRING },
                  langkah: { type: Type.STRING },
                  dampak: { type: Type.STRING },
                },
                required: ["judul", "langkah", "dampak"],
              },
              description: "3-5 rekomendasi perbaikan praktis untuk pemilik usaha.",
            },
            pertanyaanLanjutanSaran: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                "3 contoh pertanyaan singkat lanjutan yang relevan untuk ditanyakan pemilik usaha.",
            },
          },
          required: [
            "ringkasanEksekutif",
            "kesehatanKeuangan",
            "analisisArusKas",
            "analisisProdukTeruntung",
            "analisisBiayaUsaha",
            "rekomendasiAksi",
            "pertanyaanLanjutanSaran",
          ],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "Asisten AI tidak mengembalikan respons. Silakan coba lagi." },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as HasilAnalisisAI;
    cachedStatus = { checkedAt: Date.now(), available: true };
    return NextResponse.json({ hasil: parsed });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Gemini API error:", msg);
    const mapped = petakanErrorGemini(msg);
    if (mapped.status === 403 || mapped.status === 502) {
      cachedStatus = {
        checkedAt: Date.now(),
        available: false,
        reason: mapped.message,
      };
    }
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
