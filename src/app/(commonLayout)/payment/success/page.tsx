import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, ShoppingBag } from "lucide-react";
import Link from "next/link";

type SearchParams = Promise<{ [key: string]: string | undefined }>;

export default async function PaymentSuccessPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  const orderId = sp.orderId;
  const orderNumber = sp.orderNumber;
  const transactionId = sp.transactionId;

  return (
    <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <div className="surface-elevated rounded-3xl p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-success">
          Payment Confirmed
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-semibold text-foreground">
          Thank You for Your Order
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Your payment has been confirmed and the shop has been notified to
          prepare your order for dispatch.
        </p>

        <div className="mt-6 space-y-2 rounded-2xl bg-secondary/70 p-4 text-left text-xs">
          {orderNumber && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order Number</span>
              <span className="font-mono font-semibold text-foreground">
                {orderNumber}
              </span>
            </div>
          )}
          {transactionId && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono font-semibold text-foreground">
                {transactionId}
              </span>
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={orderId ? `/dashboard/orders/${orderId}` : "/dashboard/orders"}>
            <Button size="lg" className="w-full sm:w-auto">
              Track Order &amp; Receipt
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/products">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
