import { Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="flex min-h-9 items-center justify-center gap-2 bg-brand-olive px-4 py-2 text-center text-xs text-primary-foreground sm:text-sm">
      <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />

      <p>
        زیبایی در جزئیات است؛ دنیای اکسسوری‌های GEMMA را کشف کنید.
      </p>
    </div>
  );
}