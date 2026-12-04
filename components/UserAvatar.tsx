"use client";

import { useEffect, useState } from "react";
import { User } from "lucide-react";

type AvatarSize = "xs" | "sm" | "md" | "lg";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

const ICON_CLASSES: Record<AvatarSize, string> = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

function ambilInisial(nama?: string | null): string {
  const bersih = (nama || "").trim();
  if (!bersih) return "";
  const bagian = bersih.split(/\s+/).filter(Boolean);
  if (bagian.length >= 2) {
    return `${bagian[0][0] ?? ""}${bagian[1][0] ?? ""}`.toUpperCase();
  }
  return bersih.slice(0, 2).toUpperCase();
}

export default function UserAvatar({
  photoURL,
  nama,
  size = "sm",
  className = "",
}: {
  photoURL?: string | null;
  nama?: string | null;
  size?: AvatarSize;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  const safeUrl =
    typeof photoURL === "string" && photoURL.trim().startsWith("https://")
      ? photoURL.trim()
      : "";

  useEffect(() => {
    setImgError(false);
  }, [safeUrl]);

  const inisial = ambilInisial(nama);

  if (safeUrl && !imgError) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeUrl}
        alt={nama ? `Foto profil ${nama}` : "Foto profil Google"}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`shrink-0 rounded-full border border-ink/10 bg-forest-soft object-cover ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-forest/20 bg-forest-soft font-body font-bold text-forest-dark ${SIZE_CLASSES[size]} ${className}`}
    >
      {inisial ? inisial : <User className={ICON_CLASSES[size]} />}
    </span>
  );
}
