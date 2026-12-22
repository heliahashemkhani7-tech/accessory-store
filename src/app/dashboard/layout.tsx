import { auth } from "@/auth";
import { requireAdmin } from "@/shared/auth/authorization";
import { redirect } from "next/navigation";
import { DashboardNavigation } from "@/features/dashboard/presentation/components/dashboard-navigation";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  try {
    await requireAdmin();
  } catch {
    redirect("/");
  }

  return (
    <div dir="rtl" className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl font-semibold tracking-widest">
              GEMMA
            </span>
            <span className="border-r pr-3 text-sm text-muted-foreground">
              پنل مدیریت
            </span>
          </div>

          <span className="text-sm text-muted-foreground">
            {session.user.name || session.user.email}
          </span>
        </div>
      </header>

      <DashboardNavigation />

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}