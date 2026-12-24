import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        404 &middot; Page Not Found
      </p>
      <h1 className="font-editorial mt-3 text-4xl font-semibold text-foreground sm:text-5xl">
        This page could not be found
      </h1>
      <p className="mt-3 max-w-md text-sm text-ink-secondary">
        The piece or destination you are looking for may have moved or no longer
        exists in our boutique.
      </p>
      <Link href="/" className="mt-7">
        <Button size="lg" className="rounded-full">
          Return to Easyness
        </Button>
      </Link>
    </div>
  );
}
