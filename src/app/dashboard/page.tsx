import Link from "next/link";
import {
  ImageIcon,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Tags,
  Users,
} from "lucide-react";

const managementSections = [
  {
    title: "┘à╪»█î╪▒█î╪¬ ┘à╪¡╪╡┘ê┘ä╪º╪¬",
    description: "┘à╪»█î╪▒█î╪¬ ┘à╪¡╪╡┘ê┘ä╪º╪¬╪î ╪¬┘å┘ê╪╣ΓÇî┘ç╪º ┘ê ┘à┘ê╪¼┘ê╪»█î ┘ü╪▒┘ê╪┤┌»╪º┘ç",
    href: "/dashboard/products",
    icon: Package,
  },
  {
    title: "مدیریت پیام‌های تماس",
    description: "مشاهده و پیگیری پیام‌های ارسال‌شده از صفحه تماس با ما",
    href: "/dashboard/contact-messages",
    icon: MessageSquare,
  },  {
    title: "┘à╪»█î╪▒█î╪¬ ╪│┘ü╪º╪▒╪┤ΓÇî┘ç╪º",
    description: "┘à╪┤╪º┘ç╪»┘ç ┘ê ┘╛█î┌»█î╪▒█î ╪│┘ü╪º╪▒╪┤ΓÇî┘ç╪º█î ┘à╪┤╪¬╪▒█î╪º┘å",
    href: "/dashboard/orders",
    icon: ShoppingBag,
  },
  {
    title: "┘à╪»█î╪▒█î╪¬ ┌⌐╪º╪▒╪¿╪▒╪º┘å",
    description: "┘à╪┤╪º┘ç╪»┘ç ┘ê ┘à╪»█î╪▒█î╪¬ ╪¡╪│╪º╪¿ΓÇî┘ç╪º█î ┌⌐╪º╪▒╪¿╪▒█î",
    href: "/dashboard/users",
    icon: Users,
  },
  {
    title: "┘à╪»█î╪▒█î╪¬ ╪»╪│╪¬┘çΓÇî╪¿┘å╪»█îΓÇî┘ç╪º",
    description: "╪º█î╪¼╪º╪»╪î ┘ê█î╪▒╪º█î╪┤ ┘ê ┘à╪»█î╪▒█î╪¬ ╪»╪│╪¬┘çΓÇî╪¿┘å╪»█îΓÇî┘ç╪º█î ╪º╪╡┘ä█î ┘ê ╪▓█î╪▒ΓÇî╪»╪│╪¬┘çΓÇî┘ç╪º█î ┘ü╪▒┘ê╪┤┌»╪º┘ç",
    href: "/dashboard/categories",
    icon: Tags,
  },
  {
    title: "┘à╪»█î╪▒█î╪¬ ╪¿┘å╪▒┘ç╪º",
    description: "╪º█î╪¼╪º╪»╪î ┘ê█î╪▒╪º█î╪┤╪î ╪¡╪░┘ü ┘ê ┘à╪»█î╪▒█î╪¬ ╪¬╪╡╪º┘ê█î╪▒ ╪¿┘å╪▒┘ç╪º█î ┘ü╪▒┘ê╪┤┌»╪º┘ç",
    href: "/dashboard/banners",
    icon: ImageIcon,
  },
  {
    title: "مدیریت برندها",
    description: "ایجاد، ویرایش و مدیریت برندهای فروشگاه",
    href: "/dashboard/brands",
    icon: Tag,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-muted-foreground">
          <LayoutDashboard className="size-4" />
          <span className="text-sm">╪»╪º╪┤╪¿┘ê╪▒╪»</span>
        </div>

        <h1 className="text-2xl font-semibold">┘╛┘å┘ä ┘à╪»█î╪▒█î╪¬ GEMMA</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          ╪¿┘ç ╪¿╪«╪┤ ┘à╪»█î╪▒█î╪¬ ┘ü╪▒┘ê╪┤┌»╪º┘ç ╪«┘ê╪┤ ╪ó┘à╪»█î╪».
        </p>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-medium">╪¿╪«╪┤ΓÇî┘ç╪º█î ┘à╪»█î╪▒█î╪¬</h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {managementSections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                key={section.href}
                href={section.href}
                className="group rounded-xl border bg-background p-5 transition-colors hover:border-primary/50 hover:bg-muted/40"
              >
                <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-muted">
                  <Icon className="size-5 text-foreground" />
                </div>

                <h3 className="font-medium">{section.title}</h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {section.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
