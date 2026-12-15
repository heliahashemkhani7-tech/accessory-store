import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { LoginForm } from "@/features/identity/presentation/components/login-form";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

function getSafeCallbackUrl(callbackUrl?: string) {
  if (
    !callbackUrl ||
    !callbackUrl.startsWith("/") ||
    callbackUrl.startsWith("//") ||
    callbackUrl.includes("\\")
  ) {
    return "/";
  }

  try {
    const url = new URL(callbackUrl, "http://localhost");

    return url.origin === "http://localhost" ? callbackUrl : "/";
  } catch {
    return "/";
  }
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl } = await searchParams;
  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);

  return (
    <Card dir="rtl" className="w-full max-w-md border-brand-line bg-brand-ivory shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <CardTitle className="text-2xl font-semibold">
          خوش آمدید
        </CardTitle>
        <CardDescription className="leading-7">
          برای ورود به حساب کاربری خود اطلاعاتتان را وارد کنید.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <LoginForm callbackUrl={safeCallbackUrl} />

        <p className="text-center text-sm text-muted-foreground">
          هنوز در GEMMA حساب کاربری ندارید؟{" "}
          <Link
            href={`/register?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`}
            className="font-medium text-brand-rose-gold transition-colors hover:underline"
          >
            ثبت‌نام کنید
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
