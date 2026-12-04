import { NextRequest, NextResponse } from "next/server";
import {
  HARGA_PREMIUM_BULANAN,
  HARGA_PREMIUM_TAHUNAN,
  type CheckoutIntentResponse,
  type MetodeBayarLangganan,
  type PaymentGatewayProvider,
} from "@/lib/paket";
import { cariProdukDigital } from "@/lib/produkDigital";

function bacaStatusGateway(): {
  aktif: boolean;
  provider: PaymentGatewayProvider | null;
} {
  const providerRaw = (process.env.PAYMENT_GATEWAY_PROVIDER ?? "").trim().toLowerCase();
  if (providerRaw === "midtrans" && process.env.MIDTRANS_SERVER_KEY?.trim()) {
    return { aktif: true, provider: "midtrans" };
  }
  if (providerRaw === "xendit" && process.env.XENDIT_SECRET_KEY?.trim()) {
    return { aktif: true, provider: "xendit" };
  }
  if (providerRaw === "duitku" && process.env.DUITKU_API_KEY?.trim()) {
    return { aktif: true, provider: "duitku" };
  }
  return { aktif: false, provider: null };
}

export async function GET() {
  const status = bacaStatusGateway();
  return NextResponse.json({
    aktif: status.aktif,
    provider: status.provider,
  });
}

const METODE_SAH: MetodeBayarLangganan[] = ["qris", "virtual_account", "ewallet"];

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan checkout tidak valid." },
      { status: 400 }
    );
  }

  if (!raw || typeof raw !== "object") {
    return NextResponse.json(
      { error: "Data checkout wajib berupa objek JSON." },
      { status: 400 }
    );
  }

  const body = raw as Record<string, unknown>;
  const itemTipe =
    body.itemTipe === "pro" || body.itemTipe === "produk" ? body.itemTipe : null;
  if (!itemTipe) {
    return NextResponse.json(
      { error: "Tipe item checkout tidak valid." },
      { status: 400 }
    );
  }

  const itemId = typeof body.itemId === "string" ? body.itemId.trim().slice(0, 80) : "";
  const metode = METODE_SAH.includes(body.metode as MetodeBayarLangganan)
    ? (body.metode as MetodeBayarLangganan)
    : null;

  if (!metode) {
    return NextResponse.json(
      { error: "Metode pembayaran harus salah satu dari QRIS, Virtual Account, atau Dompet Digital." },
      { status: 400 }
    );
  }

  if (body.email !== undefined && body.email !== null && body.email !== "") {
    if (
      typeof body.email !== "string" ||
      body.email.length > 160 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    ) {
      return NextResponse.json(
        { error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }
  }

  let nominal = 0;
  let itemNama = "";

  if (itemTipe === "produk") {
    if (!itemId) {
      return NextResponse.json(
        { error: "ID produk digital wajib diisi." },
        { status: 400 }
      );
    }
    const produk = cariProdukDigital(itemId);
    if (!produk) {
      return NextResponse.json(
        { error: "Produk digital tidak ditemukan." },
        { status: 404 }
      );
    }
    nominal = produk.harga;
    itemNama = produk.nama;
  } else {
    const siklus =
      body.siklus === "bulanan" || body.siklus === "tahunan"
        ? body.siklus
        : null;
    if (!siklus) {
      return NextResponse.json(
        { error: "Siklus langganan harus 'bulanan' atau 'tahunan'." },
        { status: 400 }
      );
    }
    nominal = siklus === "tahunan" ? HARGA_PREMIUM_TAHUNAN : HARGA_PREMIUM_BULANAN;
    itemNama =
      siklus === "tahunan"
        ? "CuanKit Pro Tahunan"
        : "CuanKit Pro Bulanan";
  }

  const gateway = bacaStatusGateway();

  // Tidak pernah membuat pembayaran palsu: apabila gateway belum diaktifkan di server,
  // kembalikan status jujur beserta nominal resmi agar klien mengarahkan ke jalur order resmi.
  if (!gateway.aktif) {
    const resPayload: CheckoutIntentResponse = {
      tersedia: false,
      provider: null,
      itemNama,
      nominal,
      metode,
      pesan:
        "Checkout otomatis via QRIS/VA belum diaktifkan di server. Silakan lanjutkan pemesanan resmi melalui email admin CuanKit.",
    };
    return NextResponse.json(resPayload);
  }

  // Struktur siap sambung ketika kredensial Midtrans / Xendit / Duitku dikonfigurasi di server.
  const resPayload: CheckoutIntentResponse = {
    tersedia: false,
    provider: gateway.provider,
    itemNama,
    nominal,
    metode,
    pesan: `Provider ${gateway.provider} terdeteksi. Hubungkan endpoint transaksi ${gateway.provider} untuk menghasilkan tautan pembayaran langsung.`,
  };
  return NextResponse.json(resPayload);
}
