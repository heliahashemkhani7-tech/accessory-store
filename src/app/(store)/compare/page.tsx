import type { Metadata } from "next";
import ComparePage from "@/features/storefront/presentation/components/storefront-comparison-page";

export const metadata: Metadata = {
  title: "مقایسه محصولات | GEMMA",
  description: "مقایسه ویژگی‌ها، قیمت و موجودی محصولات GEMMA",
};

export default function CompareRoute() {
  return <ComparePage />;
}