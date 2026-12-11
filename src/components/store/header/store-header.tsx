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
    <>
      <header className="relative z-40 w-full bg-card">
        <AnnouncementBar />

        <div className="mx-auto max-w-[var(--content-max-width)] px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-24 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 py-4 md:min-h-28 md:gap-6">
            <div className="col-start-1 row-start-1 flex min-w-0 items-center justify-start">
              <BrandLogo />
            </div>

            <div className="col-start-2 row-start-1 hidden w-full min-w-0 md:flex md:justify-center">
              <form
                action="/products"
                method="GET"
                role="search"
                className="flex h-12 w-full max-w-[34rem] items-center gap-3 rounded-lg border border-brand-line bg-background px-4 transition-colors focus-within:border-brand-rose-gold"
              >
                <input
                  type="search"
                  name="search"
                  placeholder="نام محصول یا دسته‌بندی موردنظرت را جست‌وجو کن..."
                  aria-label="جست‌وجوی محصولات"
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-brand-muted"
                />
                <button
                  type="submit"
                  aria-label="جست‌وجو"
                  className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-olive text-primary-foreground transition-colors hover:bg-brand-olive-hover"
                >
                  <Search size={18} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="col-start-3 row-start-1 flex items-center justify-end">
              <HeaderActions isAuthenticated={isAuthenticated} />
            </div>
          </div>

          <div className="pb-4 md:hidden">
            <form
              action="/products"
              method="GET"
              role="search"
              className="flex h-11 w-full items-center gap-3 rounded-lg border border-brand-line bg-background px-3 transition-colors focus-within:border-brand-rose-gold"
            >
              <Search
                size={18}
                strokeWidth={1.8}
                className="shrink-0 text-brand-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                name="search"
                placeholder="جست‌وجوی محصولات GEMMA..."
                aria-label="جست‌وجوی محصولات"
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-brand-muted"
              />
            </form>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-50 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--content-max-width)] rounded-2xl border border-white/50 bg-white/35 px-4 shadow-lg shadow-brand-brown/5 backdrop-blur-2xl sm:px-6 lg:px-8">
          <StoreNavigation />
        </div>
      </div>
    </>
  );
}