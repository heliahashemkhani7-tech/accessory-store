import Link from "next/link";
import { auth } from "@/auth";
import { requireAdmin } from "@/shared/auth/authorization";
import { redirect } from "next/navigation";

const dashboardNavigation = [
  { href: "/dashboard", label: "داشبورد" },
  { href: "/dashboard/notifications", label: "ارسال اعلان" },
  { href: "/dashboard/discounts", label: "مدیریت تخفیف‌ها" },
  { href: "/dashboard/inventory", label: "مدیریت موجودی" },
];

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
          <div>
            <span className="font-serif text-xl font-semibold tracking-widest">
              GEMMA
            </span>
            <span className="mr-3 text-sm text-muted-foreground">
              پنل مدیریت
            </span>
          </div>

          <span className="text-sm text-muted-foreground">
            {session.user.name || session.user.email}
          </span>
        </div>
      </header>

      <nav className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {dashboardNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}