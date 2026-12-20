import type { Metadata } from "next";
import {
  MessageCircle,
  Sparkles,
  ArrowDown,
  Heart,
  Send,
} from "lucide-react";

import { ContactForm } from "@/features/contact/presentation/components/contact-form";

export const metadata: Metadata = {
  title: "تماس با ما | GEMMA",
  description: "برای ارتباط با تیم GEMMA پیام خود را از طریق فرم تماس ارسال کنید.",
};

export default function ContactPage() {
  return (
    <main dir="rtl" className="overflow-hidden bg-background">
      <section className="relative overflow-hidden bg-brand-ivory">
        <div className="pointer-events-none absolute -left-24 -top-28 size-80 rounded-full border border-brand-rose-gold/15" />
        <div className="pointer-events-none absolute -left-12 -top-16 size-56 rounded-full border border-brand-rose-gold/20" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 size-72 rounded-full bg-brand-rose-gold/5 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-12 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-rose-gold/20 bg-white/60 px-4 py-2 text-xs font-medium text-brand-rose-gold">
              <Sparkles className="size-4" />
              همراه شما در هر قدم
            </div>

            <h1 className="mt-7 text-4xl font-semibold leading-[1.7] tracking-tight text-brand-brown sm:text-5xl lg:text-6xl">
              گفت‌وگو را
              <span className="block text-brand-rose-gold">
                از اینجا آغاز کنیم.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-9 text-brand-muted sm:text-base">
              هر پرسش، پیشنهاد یا نظری برای ما ارزشمند است. خوشحال می‌شویم
              پیام شما را بخوانیم و برای ساختن تجربه‌ای بهتر در کنار شما باشیم.
            </p>

            <a
              href="#contact-form"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-brand-brown px-6 py-3.5 text-sm text-white transition hover:bg-brand-brown/90"
            >
              ارسال پیام
              <ArrowDown className="size-4" />
            </a>
          </div>

          <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
            <div className="absolute inset-5 rounded-full border border-brand-rose-gold/20" />
            <div className="absolute inset-12 rounded-full border border-brand-rose-gold/20" />
            <div className="absolute inset-20 rounded-full bg-white/50 shadow-[0_20px_80px_rgba(120,80,70,0.08)] backdrop-blur-sm" />

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-white text-brand-rose-gold shadow-lg shadow-brand-rose-gold/10">
                <MessageCircle className="size-9 stroke-[1.2]" />
              </div>
              <p className="mt-7 font-serif text-3xl tracking-[0.22em] text-brand-brown">
                GEMMA
              </p>
              <div className="mt-4 flex items-center gap-2 text-brand-rose-gold">
                <span className="h-px w-8 bg-brand-rose-gold/40" />
                <Heart className="size-3.5" />
                <span className="h-px w-8 bg-brand-rose-gold/40" />
              </div>
              <p className="mt-4 text-xs tracking-wide text-brand-muted">
                ظرافت در تمام جزئیات
              </p>
            </div>

            <Sparkles className="absolute right-8 top-12 size-6 text-brand-rose-gold/60" />
            <Sparkles className="absolute bottom-14 left-8 size-5 text-brand-rose-gold/50" />
          </div>
        </div>
      </section>

      <section className="relative px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-xl">
            <p className="text-xs font-medium tracking-wide text-brand-rose-gold">
              ارتباط با GEMMA
            </p>
            <h2 className="mt-3 text-2xl font-semibold leading-relaxed text-brand-brown sm:text-3xl">
              مشتاق شنیدن صدای شما هستیم
            </h2>
            <p className="mt-3 text-sm leading-8 text-muted-foreground">
              فرم زیر را تکمیل کنید تا پیام شما به دست تیم ما برسد.
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[0.75fr_1.5fr] lg:gap-12">
            <aside className="relative overflow-hidden rounded-3xl bg-brand-brown p-7 text-white sm:p-9">
              <div className="absolute -left-16 -top-16 size-52 rounded-full border border-white/10" />
              <div className="absolute -left-8 -top-8 size-36 rounded-full border border-white/10" />

              <div className="relative">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-brand-rose-gold">
                  <MessageCircle className="size-6" />
                </span>

                <h3 className="mt-8 text-xl font-semibold leading-relaxed">
                  هر پیام، آغاز یک ارتباط ارزشمند
                </h3>

                <p className="mt-4 text-sm leading-9 text-white/70">
                  نظرات و پیشنهادهای شما به ما کمک می‌کند خدمات و تجربه‌ی
                  بهتری برای همراهان GEMMA فراهم کنیم.
                </p>

                <div className="mt-10 border-t border-white/15 pt-6">
                  <p className="font-serif text-2xl tracking-[0.2em] text-brand-rose-gold">
                    GEMMA
                  </p>
                  <p className="mt-3 text-xs leading-7 text-white/60">
                    از اینکه برای ارتباط با ما وقت می‌گذارید سپاسگزاریم.
                  </p>
                </div>
              </div>
            </aside>

            <section
              id="contact-form"
              className="scroll-mt-24 rounded-3xl border border-brand-line/80 bg-card p-5 shadow-[0_16px_60px_rgba(80,55,45,0.06)] sm:p-8 lg:p-10"
            >
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-brand-rose-gold">
                    فرم تماس
                  </p>
                  <h3 className="mt-3 text-xl font-semibold text-foreground sm:text-2xl">
                    پیام خود را بنویسید
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    اطلاعات خود را وارد کنید تا پیام شما ثبت شود.
                  </p>
                </div>

                <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-ivory text-brand-rose-gold sm:flex">
                  <Send className="size-5" />
                </div>
              </div>

              <ContactForm />
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}