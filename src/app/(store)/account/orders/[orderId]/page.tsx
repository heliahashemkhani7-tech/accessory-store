import { MyOrderDetailsPageContent } from "@/features/orders/presentation/components/my-order-details-page-content";

type MyOrderDetailsPageProps = {
  params: Promise<{
    orderId: string;
  }>;
};

export default async function MyOrderDetailsPage({
  params,
}: MyOrderDetailsPageProps) {
  const { orderId } = await params;

  return <MyOrderDetailsPageContent orderId={orderId} />;
}