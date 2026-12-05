import type { ReactNode } from "react";

import { StoreHeader } from "@/components/store/header/store-header";
import { StoreFooter } from "@/components/store/footer/store-footer";

type StoreLayoutProps = {
  children: ReactNode;
};

export default function StoreLayout({ children }: StoreLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />

      <main className="flex-1">
        {children}
      </main>

      <StoreFooter />
    </div>
  );
}