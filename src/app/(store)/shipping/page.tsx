import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ShippingPageContent } from "@/features/shipping/presentation/components/shipping-page-content";

export default async function ShippingPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=%2Fshipping");
  }

  return <ShippingPageContent userId={session.user.id} />;
}