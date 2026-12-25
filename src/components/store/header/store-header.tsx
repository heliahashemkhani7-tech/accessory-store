import { Search } from "lucide-react";

import { AnnouncementBar } from "./announcement-bar";
import { BrandLogo } from "./brand-logo";
import { HeaderActions } from "./header-actions";
import { StoreNavigation } from "./store-navigation";

type StoreHeaderProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
  storeName?: string;
  storeLogo?: string;
};

export function StoreHeader({
  isAuthenticated,
  isAdmin,
  storeName,
  storeLogo,
}: StoreHeaderProps) {
  return (
    <>
      <header className="relative z-40 w-full border-b border-brand-line/60 bg-card">
        <AnnouncementBar />

        <div className="mx-auto max-w-[var(--content-max-width)] px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-24 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 py-4 md:min-h-28 md:gap-6">
            <div className="col-start-1 row-start-1 flex min-w-0 items-center justify-start">
              <BrandLogo name={storeName} logo={storeLogo} />
            </div>

            <div className="col-start-2 row-start-1 hidden w-full min-w-0 md:flex md:justify-center">
              <form
                action="/products"
                method="GET"
                role="search"
                className="group flex h-12 w-full max-w-[34rem] items-center gap-3 rounded-full border border-brand-line/80 bg-background/80 px-2 pl-3 transition-all duration-300 hover:border-brand-rose-gold/50 focus-within:border-brand-rose-gold focus-within:bg-card focus-within:shadow-md focus-within:shadow-brand-rose-gold/5"
              >
                <input
                  type="search"
                  name="search"
                  placeholder="نام محصول یا دسته‌بندی مورد نظرتان را جست‌وجو کنید..."
                  aria-label="جست‌وجوی محصولات"
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-brand-muted/80"
                />
                <button
                  type="submit"
                  aria-label="جست‌وجو"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-olive text-primary-foreground transition-all duration-300 hover:bg-brand-olive-hover hover:shadow-md"
                >
                  <Search size={17} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="col-start-3 row-start-1 flex items-center justify-end">
              <HeaderActions isAuthenticated={isAuthenticated} isAdmin={isAdmin} />
            </div>
          </div>

          <div className="pb-4 md:hidden">
            <form
              action="/products"
              method="GET"
              role="search"
              className="flex h-11 w-full items-center gap-3 rounded-full border border-brand-line/80 bg-background/80 px-4 transition-all duration-300 focus-within:border-brand-rose-gold focus-within:bg-card focus-within:shadow-sm"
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
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-brand-muted/80"
              />
            </form>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-50 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--content-max-width)] rounded-2xl border border-brand-line/70 bg-card/75 px-3 shadow-floating backdrop-blur-2xl transition-colors duration-300 sm:px-5 lg:px-7">
          <StoreNavigation />
        </div>
      </div>
    </>
  );
}