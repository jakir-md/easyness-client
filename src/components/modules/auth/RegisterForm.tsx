"use client";

import GoogleLoginButton from "@/components/modules/auth/GoogleLoginButton";
import InputFieldError from "@/components/shared/InputFieldError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerUser } from "@/services/auth/registerUser";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const [state, formAction, isPending] = useActionState(registerUser, null);

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-lg lg:grid-cols-12">
      <div className="hidden flex-col justify-between border-r border-border bg-primary-soft p-10 text-foreground lg:col-span-5 lg:flex">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <ShoppingBag className="h-3.5 w-3.5" />
            Customer Account
          </span>
          <h2 className="font-editorial mt-4 text-3xl font-bold leading-snug text-foreground">
            Create your Easyness shopping account.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Shop clothing, sneakers, leather belts, and accessories from curated
            local shops with live order tracking and instant receipts.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-primary/15 bg-card p-5 text-xs text-ink-secondary shadow-sm">
          <p>&bull; Save shipping addresses for faster checkout</p>
          <p>&bull; Track every order step from dispatch to delivery</p>
          <p>&bull; Download official receipts anytime</p>
          <div className="border-t border-border pt-3">
            Want to sell your wearables?{" "}
            <Link
              href="/open-shop"
              className="font-semibold text-primary hover:underline"
            >
              Open a Shop &rarr;
            </Link>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-8 lg:col-span-7 lg:p-10">
        <div className="mb-6">
          <h1 className="font-editorial text-2xl font-bold text-foreground sm:text-3xl">
            Create Customer Account
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Already have an account?{" "}
            <Link
              href={
                redirect
                  ? `/login?redirect=${encodeURIComponent(redirect)}`
                  : "/login"
              }
              className="font-semibold text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        {state?.message && !state.success && (
          <div className="mb-5 rounded-xl border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm text-destructive">
            {state.message}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="role" value="CUSTOMER" />
          {redirect && <input type="hidden" name="redirect" value={redirect} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Full Name *
              </label>
              <Input
                name="name"
                defaultValue={state?.inputs?.name || ""}
                placeholder="Tanvir Hasan"
                required
              />
              <InputFieldError field="name" state={state} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Phone (Optional)
              </label>
              <Input
                name="phone"
                defaultValue={state?.inputs?.phone || ""}
                placeholder="+88017..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Email Address *
            </label>
            <Input
              name="email"
              type="email"
              defaultValue={state?.inputs?.email || ""}
              placeholder="you@example.com"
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

          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full"
            disabled={isPending}
          >
            {isPending ? "Creating Account..." : "Create Account"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            Or continue with
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>
        <GoogleLoginButton redirect={redirect || undefined} />

        <p className="mt-6 text-center text-xs text-muted-foreground lg:hidden">
          Looking to sell on Easyness?{" "}
          <Link
            href="/open-shop"
            className="font-semibold text-primary hover:underline"
          >
            Open a Shop
          </Link>
        </p>
      </div>
    </div>
  );
}
