import type { ReactNode } from "react";

type AuthLayoutProps = {
  children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-brand-muted-surface p-4 sm:p-6"
    >
      {children}
    </main>
  );
}