import type { Metadata } from "next";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { StoreHeader } from "@/components/store/header/store-header";
import { StoreFooter } from "@/components/store/footer/store-footer";
import { StorefrontComparisonBar } from "@/features/storefront/presentation/components/storefront-comparison-bar";
import { GuestCommerceMergeSync } from "@/features/guest-commerce/presentation/components/guest-commerce-merge-sync";
import { getPublicStoreSettings } from "@/features/settings/settings.server";

export const dynamic = "force-dynamic";

type StoreLayoutProps = {
  children: ReactNode;
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicStoreSettings();

  return {
    ...(settings["seo.title"]
      ? { title: { absolute: settings["seo.title"] } }
      : {}),
    ...(settings["seo.description"]
      ? { description: settings["seo.description"] }
      : {}),
  };
}

export default async function StoreLayout({ children }: StoreLayoutProps) {
  const [session, settings] = await Promise.all([
    auth(),
    getPublicStoreSettings(),
  ]);

  const isAuthenticated = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        storeName={settings["store.name"]}
        storeLogo={settings["store.logo"]}
      />

      {isAuthenticated && <GuestCommerceMergeSync />}

      <main className="flex-1">{children}</main>

      <StorefrontComparisonBar />
      <StoreFooter settings={settings} />
    </div>
  );
}