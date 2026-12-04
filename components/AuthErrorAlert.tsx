"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ExternalLink } from "lucide-react";
import { useFirebaseAuth } from "@/components/FirebaseProvider";

export default function AuthErrorAlert({
  className = "",
}: {
  className?: string;
}) {
  const { authError, clearAuthError } = useFirebaseAuth();
  const [inIframe, setInIframe] = useState(false);
  const [href, setHref] = useState("/");

  useEffect(() => {
    try {
      setInIframe(window.self !== window.top);
      setHref(window.location.href);
    } catch {
      setInIframe(true);
    }
  }, []);

  if (!authError) return null;

  return (
    <div
      role="alert"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ledger/20 bg-ledger/5 px-3.5 py-2.5 font-body text-xs text-ledger ${className}`}
    >
      <div className="flex min-w-0 items-start gap-2">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="leading-relaxed">{authError}</span>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {inIframe && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-forest underline"
          >
            <span>Buka di Tab Baru</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        <button
          type="button"
          onClick={clearAuthError}
          className="font-semibold underline"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
