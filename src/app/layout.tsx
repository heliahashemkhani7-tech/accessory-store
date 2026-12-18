import "@fontsource-variable/vazirmatn";
import type { Metadata } from "next";
import "./globals.css";

import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/providers/query-provider";
import { AuthSessionProvider } from "@/providers/auth-session-provider";
import { ThemeProvider } from "@/providers/theme-provider";

export const metadata: Metadata = {
  title: {
    default: "فروشگاه اکسسوری",
    template: "%s | فروشگاه اکسسوری",
  },
  description: "فروشگاه آنلاین زیورآلات و اکسسوری‌های مد و پوشاک",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AuthSessionProvider>
            <QueryProvider>{children}</QueryProvider>
          </AuthSessionProvider>
          <Toaster position="top-left" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
