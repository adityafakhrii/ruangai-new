import { redirect } from "next/navigation";
import { getCheckoutOrder } from "@/lib/checkout";

interface CheckoutPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { orderId } = await params;
  const orderView = await getCheckoutOrder(orderId);

  if (orderView?.registrationId) {
    redirect(`/dashboard/events/${orderView.registrationId}?awaiting_access=1`);
  }

  redirect("/dashboard");
}
