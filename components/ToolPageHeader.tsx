import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ToolPageHeader({
  title,
  backHref = "/alat",
  backLabel = "Kembali",
  action,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4 print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-surface text-ink transition hover:border-forest/30 hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="truncate font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {title}
        </h1>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
