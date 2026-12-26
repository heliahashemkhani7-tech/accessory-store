import { StorefrontSearch } from "@/features/storefront/presentation/components/storefront-search";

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
      <header className="relative w-full border-b border-brand-line/60 bg-card">
        <AnnouncementBar />

        <div className="mx-auto max-w-[var(--content-max-width)] px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-24 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 py-4 md:min-h-28 md:gap-6">
            <div className="col-start-1 row-start-1 flex min-w-0 items-center justify-start">
              <BrandLogo name={storeName} logo={storeLogo} />
            </div>

            <div className="col-start-2 row-start-1 hidden w-full min-w-0 md:flex md:justify-center">
              <StorefrontSearch variant="desktop" />
            </div>

            <div className="col-start-3 row-start-1 flex items-center justify-end">
              <HeaderActions isAuthenticated={isAuthenticated} isAdmin={isAdmin} />
            </div>
          </div>

          <div className="pb-4 md:hidden">
            <StorefrontSearch variant="mobile" />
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