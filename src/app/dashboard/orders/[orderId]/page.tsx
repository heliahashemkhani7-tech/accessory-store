import { AdminOrderDetails } from "@/features/orders/presentation/components/admin-order-details";

type AdminOrderDetailsPageProps = {
  params: Promise<{
    orderId: string;
  }>;
};

export default async function AdminOrderDetailsPage({
  params,
}: AdminOrderDetailsPageProps) {
  const { orderId } = await params;

  return <AdminOrderDetails orderId={orderId} />;
}