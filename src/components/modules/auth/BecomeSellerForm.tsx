"use client";

import ImageUploader from "@/components/shared/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { becomeSellerAction } from "@/services/auth/becomeSeller";
import { UserInfo } from "@/types";
import { ArrowRight, CheckCircle2, Store } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function BecomeSellerForm({ user }: { user: UserInfo }) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    shopName: "",
    phone: user.phone || "",
    shopBio: "",
    shopBannerUrl: "",
    shopLogoUrl: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.shopName.trim().length < 2) {
      toast.error("Shop name must be at least 2 characters");
      return;
    }

    setSubmitting(true);
    try {
      const res = await becomeSellerAction(form);
      if (res && !res.success) {
        toast.error(res.message || "Could not launch your shop");
        setSubmitting(false);
      }
    } catch (err: any) {
      // NEXT_REDIRECT propagates cleanly on success
      if (!err?.digest?.startsWith("NEXT_REDIRECT")) {
        toast.error(err?.message || "Something went wrong");
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-lg lg:grid-cols-12">
      <div className="hidden flex-col justify-between border-r border-border bg-primary-soft p-10 text-foreground lg:col-span-5 lg:flex">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
            <Store className="h-3.5 w-3.5" />
            Upgrade to Seller
          </span>
          <h2 className="font-editorial mt-4 text-3xl font-bold leading-snug text-foreground">
            Launch your wearables shop using your existing account.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Welcome, <strong className="text-foreground">{user.name}</strong>!
            You keep your existing orders and addresses while unlocking your own
            storefront at{" "}
            <span className="font-mono font-semibold text-primary">
              /shop/your-brand
            </span>
            .
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-primary/15 bg-card p-5 text-xs text-ink-secondary shadow-sm">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Signed in as {user.email}
          </p>
          <p>&bull; Upload your shop banner, category cards &amp; wearables</p>
          <p>&bull; Track revenue &amp; fulfill customer orders in Seller Studio</p>
          <p>&bull; Continue shopping &amp; tracking your own orders anytime</p>
        </div>
      </div>

      <div className="p-7 sm:p-10 lg:col-span-7">
        <div className="mb-6">
          <h1 className="font-editorial text-2xl font-bold text-foreground sm:text-3xl">
            Open Your Shop
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Set up your shop identity below to unlock Seller Studio immediately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Shop / Brand Name *
              </label>
              <Input
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                placeholder="e.g. Kova Streetwear"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Business Phone *
              </label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+88017..."
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Shop Bio / Story (Optional)
            </label>
            <Textarea
              value={form.shopBio}
              onChange={(e) => setForm({ ...form, shopBio: e.target.value })}
              placeholder="Tell shoppers what wearables your brand offers (clothing, shoes, leather belts, accessories...)"
              className="min-h-[80px]"
            />
          </div>

          <ImageUploader
            folder="banners"
            label="Shop Banner Image (Optional — can add later)"
            multiple={false}
            values={form.shopBannerUrl ? [form.shopBannerUrl] : []}
            onChange={(urls) =>
              setForm({ ...form, shopBannerUrl: urls[0] || "" })
            }
          />

          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full"
            disabled={submitting}
          >
            {submitting ? "Launching Your Shop..." : "Launch My Seller Shop"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
