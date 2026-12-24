"use client";

import InputFieldError from "@/components/shared/InputFieldError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { registerUser } from "@/services/auth/registerUser";
import { ArrowRight, Store } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

export default function SellerRegisterForm() {
  const [state, formAction, isPending] = useActionState(registerUser, null);

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-lg lg:grid-cols-12">
      <div className="hidden flex-col justify-between border-r border-border bg-primary-soft p-10 text-foreground lg:col-span-5 lg:flex">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
            <Store className="h-3.5 w-3.5" />
            Seller Onboarding
          </span>
          <h2 className="font-editorial mt-4 text-3xl font-bold leading-snug text-foreground">
            Open your own wearables shop on Easyness.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Register your clothing, footwear, belts, or accessories shop and get
            your own dedicated storefront page at{" "}
            <span className="font-mono font-semibold text-primary">
              /shop/your-brand
            </span>
            .
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-primary/15 bg-card p-5 text-xs text-ink-secondary shadow-sm">
          <p>&bull; Upload your custom shop banner, logo &amp; category cards</p>
          <p>&bull; Manage products, stock, and pricing from Seller Studio</p>
          <p>&bull; Track sales charts &amp; fulfill incoming customer orders</p>
          <div className="border-t border-border pt-3">
            Just looking to shop?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary hover:underline"
            >
              Create Customer Account &rarr;
            </Link>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-8 lg:col-span-7 lg:p-10">
        <div className="mb-6">
          <h1 className="font-editorial text-2xl font-bold text-foreground sm:text-3xl">
            Register Your Shop
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Already have a seller account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline"
            >
              Sign in to Seller Studio
            </Link>
          </p>
        </div>

        {state?.message && !state.success && (
          <div className="mb-5 rounded-xl border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm text-destructive">
            {state.message}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="role" value="SELLER" />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Shop / Brand Name *
            </label>
            <Input
              name="shopName"
              defaultValue={state?.inputs?.shopName || ""}
              placeholder="e.g. Kova Streetwear or Stride Footwear"
              required
            />
            <InputFieldError field="shopName" state={state} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Owner Full Name *
              </label>
              <Input
                name="name"
                defaultValue={state?.inputs?.name || ""}
                placeholder="Nadia Karim"
                required
              />
              <InputFieldError field="name" state={state} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Business Phone *
              </label>
              <Input
                name="phone"
                defaultValue={state?.inputs?.phone || ""}
                placeholder="+88017..."
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Shop Description (Optional)
            </label>
            <Textarea
              name="shopBio"
              defaultValue={(state?.inputs as any)?.shopBio || ""}
              placeholder="Tell shoppers what wearables your brand specializes in (clothing, shoes, leather belts, accessories...)"
              className="min-h-[76px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Business Email *
              </label>
              <Input
                name="email"
                type="email"
                defaultValue={state?.inputs?.email || ""}
                placeholder="studio@yourbrand.com"
                required
              />
              <InputFieldError field="email" state={state} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Password *
              </label>
              <Input
                name="password"
                type="password"
                placeholder="At least 6 characters"
                required
              />
              <InputFieldError field="password" state={state} />
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full"
            disabled={isPending}
          >
            {isPending ? "Launching Your Shop..." : "Create Seller Shop"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground lg:hidden">
          Shopping as a customer?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create Customer Account
          </Link>
        </p>
      </div>
    </div>
  );
}
