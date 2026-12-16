import type { ReactNode } from "react";

import { auth } from "@/auth";
import { StoreHeader } from "@/components/store/header/store-header";
import { StoreFooter } from "@/components/store/footer/store-footer";
import { GuestCommerceMergeSync } from "@/features/guest-commerce/presentation/components/guest-commerce-merge-sync";

type StoreLayoutProps = {
  children: ReactNode;
};

export default async function StoreLayout({ children }: StoreLayoutProps) {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user?.id);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader isAuthenticated={isAuthenticated} isAdmin={isAdmin} />

      {isAuthenticated && <GuestCommerceMergeSync />}

      <main className="flex-1">
        {children}
      </main>

      <StoreFooter />
    </div>
  );
}