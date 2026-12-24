import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";
import Link from "next/link";

type SearchParams = Promise<{ [key: string]: string | undefined }>;

export default async function PaymentCancelPage(props: {
  searchParams: SearchParams;
}) {
  const sp = await props.searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <div className="surface-elevated rounded-3xl p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-warning-soft text-warning">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="font-editorial mt-5 text-3xl font-semibold text-foreground">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          You cancelled the payment step. You can resume checkout or cancel the
          pending order anytime from your dashboard.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={sp.orderId ? `/dashboard/orders/${sp.orderId}` : "/dashboard/orders"}
          >
            <Button size="lg">Go to My Orders</Button>
          </Link>
          <Link href="/products">
            <Button variant="outline" size="lg">
              Return to Collection
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
