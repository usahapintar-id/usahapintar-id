import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import type {
  HasilAnalisisAI,
  RingkasanDataUsahaInput,
} from "@/lib/analisisAI";

function buatKlienGemini(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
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
  if (!process.env.GEMINI_API_KEY) {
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
    return NextResponse.json({ hasil: parsed });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Gemini API error:", msg);

    if (msg.includes("403") || msg.includes("API_KEY_INVALID")) {
      return NextResponse.json(
        {
          error:
            "Kunci API Gemini tidak valid atau belum aktif. Periksa pengaturan di Settings > Secrets.",
        },
        { status: 403 }
      );
    }

    if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
      return NextResponse.json(
        {
          error:
            "Batas permintaan layanan AI sementara tercapai. Tunggu beberapa saat lalu coba lagi.",
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Terjadi kendala saat menghubungi layanan Asisten AI. Silakan coba beberapa saat lagi.",
      },
      { status: 500 }
    );
  }
}
