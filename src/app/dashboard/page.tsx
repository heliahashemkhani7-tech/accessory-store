import Link from "next/link";
import {
  BookOpen,
  ImageIcon,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  Percent,
  ShoppingBag,
  Warehouse,
  Tag,
  Tags,
  Users,
} from "lucide-react";

const managementSections = [
  {
    title: "مدیریت محصولات",
    description: "مدیریت محصولات، تنوع‌ها و موجودی فروشگاه",
    href: "/dashboard/products",
    icon: Package,
  },
  {
    title: "مدیریت مقالات وبلاگ",
    description: "ایجاد، ویرایش، انتشار و مدیریت مقالات",
    href: "/dashboard/blog",
    icon: BookOpen,
  },
  {
    title: "مدیریت پیام‌های تماس",
    description: "مشاهده و پیگیری پیام‌های ارسال‌شده از صفحه تماس با ما",
    href: "/dashboard/contact-messages",
    icon: MessageSquare,
  },
  {
    title: "مدیریت سفارش‌ها",
    description: "مشاهده و پیگیری سفارش‌های مشتریان",
    href: "/dashboard/orders",
    icon: ShoppingBag,
  },
  {
    title: "مدیریت کاربران",
    description: "مشاهده و مدیریت حساب‌های کاربری",
    href: "/dashboard/users",
    icon: Users,
  },
  {
    title: "مدیریت دسته‌بندی‌ها",
    description:
      "ایجاد، ویرایش و مدیریت دسته‌بندی‌های اصلی و زیر‌دسته‌های فروشگاه",
    href: "/dashboard/categories",
    icon: Tags,
  },
  {
    title: "مدیریت بنرها",
    description: "ایجاد، ویرایش، حذف و مدیریت تصاویر بنرهای فروشگاه",
    href: "/dashboard/banners",
    icon: ImageIcon,
  },
  {
    title: "مدیریت برندها",
    description: "ایجاد، ویرایش و مدیریت برندهای فروشگاه",
    href: "/dashboard/brands",
    icon: Tag,
  },
  {
    title: "مدیریت تخفیف‌ها",
    description: "ایجاد و مدیریت تخفیف‌ها و کدهای کوپن فروشگاه",
    href: "/dashboard/discounts",
    icon: Percent,
  },
  {
    title: "مدیریت موجودی",
    description: "مشاهده موجودی محصولات، موجودی رزروشده و کالاهای کم‌موجود",
    href: "/dashboard/inventory",
    icon: Warehouse,
  },
  {
    title: "ارسال اعلان سیستمی",
    description: "ارسال پیام‌های عمومی به همه مشتریان فروشگاه",
    href: "/dashboard/notifications",
    icon: Megaphone,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-muted-foreground">
          <LayoutDashboard className="size-4" />
          <span className="text-sm">داشبورد</span>
        </div>

        <h1 className="text-2xl font-semibold">پنل مدیریت GEMMA</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          به بخش مدیریت فروشگاه خوش آمدید.
        </p>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-medium">بخش‌های مدیریت</h2>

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