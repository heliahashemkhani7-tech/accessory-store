import { Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="flex min-h-7 items-center justify-center gap-2 bg-brand-olive px-3 py-1.5 text-center text-[0.7rem] text-primary-foreground sm:text-xs">
      <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
      <p>زیبایی در جزئیات است؛ دنیای اکسسوری‌های GEMMA را کشف کنید.</p>
    </div>
  );
}