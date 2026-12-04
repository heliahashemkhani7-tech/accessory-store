import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { LoginForm } from "@/features/identity/presentation/components/login-form";

export default function LoginPage() {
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
        <LoginForm />

        <p className="text-center text-sm text-muted-foreground">
          هنوز در GEMMA حساب کاربری ندارید؟{" "}
          <Link
            href="/register"
            className="font-medium text-brand-rose-gold transition-colors hover:underline"
          >
            ثبت‌نام کنید
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}