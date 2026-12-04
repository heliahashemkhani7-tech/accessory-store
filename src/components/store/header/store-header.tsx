import { auth } from "@/auth";
import { Search } from "lucide-react";

import { AnnouncementBar } from "./announcement-bar";
import { BrandLogo } from "./brand-logo";
import { HeaderActions } from "./header-actions";
import { StoreNavigation } from "./store-navigation";

export async function StoreHeader() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user);

  return (
    <header className="relative z-40 w-full border-b border-brand-line bg-card">
      <AnnouncementBar />

      <div className="mx-auto max-w-[var(--content-max-width)] px-4 sm:px-6 lg:px-8">
        <div className="grid min-h-20 grid-cols-[1fr_auto_1fr] items-center gap-3 pt-5 sm:min-h-20">
          <div className="hidden min-w-0 md:flex md:flex-col md:justify-center">
            <form
              action="/products"
              method="GET"
              role="search"
              className="flex h-9 max-w-64 items-center gap-2 rounded-full border border-brand-line bg-background px-4 transition-colors focus-within:border-brand-rose-gold"
            >
              <input
                type="search"
                name="search"
                placeholder="جست‌وجوی محصولات..."
                aria-label="جست‌وجوی محصولات"
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                aria-label="جست‌وجو"
                className="shrink-0 text-brand-muted transition-colors hover:text-brand-rose-gold"
              >
                <Search size={17} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </form>

            <p className="mt-2 hidden text-xs tracking-wide text-brand-muted lg:block">
              ظرافت، در انتخاب‌های شماست
            </p>
          </div>

          <div className="col-start-2 row-start-1 flex items-center justify-center">
            <BrandLogo />
          </div>

          <div className="col-start-3 row-start-1 flex items-center justify-end">
            <HeaderActions isAuthenticated={isAuthenticated} />
          </div>
        </div>

        <div className="pb-2 md:hidden">
          <form
            action="/products"
            method="GET"
            role="search"
            className="flex h-9 w-full items-center gap-3 rounded-xl border border-brand-line bg-background px-4 transition-colors focus-within:border-brand-rose-gold"
          >
            <Search
              size={17}
              strokeWidth={1.7}
              className="shrink-0 text-brand-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              name="search"
              placeholder="جست‌وجو در محصولات GEMMA"
              aria-label="جست‌وجوی محصولات"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </form>
        </div>

        <StoreNavigation />
      </div>
    </header>
  );
}
