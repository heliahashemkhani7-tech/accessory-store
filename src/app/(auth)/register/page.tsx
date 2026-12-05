import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { RegisterForm } from "@/features/identity/presentation/components/register-form";

export default function RegisterPage() {
  return (
    <Card dir="rtl" className="w-full max-w-md border-brand-line bg-brand-ivory shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <CardTitle className="text-2xl font-semibold">
          ساخت حساب کاربری
        </CardTitle>
        <CardDescription className="leading-7">
          برای پیوستن به GEMMA اطلاعات زیر را تکمیل کنید.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <RegisterForm />

        <p className="text-center text-sm text-muted-foreground">
          قبلاً در GEMMA ثبت‌نام کرده‌اید؟{" "}
          <Link
            href="/login"
            className="font-medium text-brand-rose-gold transition-colors hover:underline"
          >
            وارد شوید
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}