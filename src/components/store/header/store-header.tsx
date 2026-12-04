import { auth } from "@/auth";

import { AnnouncementBar } from "./announcement-bar";
import { BrandLogo } from "./brand-logo";
import { HeaderActions } from "./header-actions";
import { StoreNavigation } from "./store-navigation";

export async function StoreHeader() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user);

  return (
    <header className="relative z-40 w-full bg-card">
      <AnnouncementBar />

      <div className="mx-auto max-w-[var(--content-max-width)] px-4 sm:px-6">
        <div className="grid min-h-24 grid-cols-[1fr_auto_1fr] items-center gap-2 py-4">
          <div className="hidden md:block">
            <p className="text-xs text-brand-muted">
              ظرافت، در انتخاب‌های شماست
            </p>
          </div>

          <div className="md:hidden">
            <BrandLogo />
          </div>

          <div className="hidden md:block">
            <BrandLogo />
          </div>

          <div className="col-start-3">
            <HeaderActions isAuthenticated={isAuthenticated} />
          </div>
        </div>

        <StoreNavigation />
      </div>
    </header>
  );
}