"use client";

import ImageUploader from "@/components/shared/ImageUploader";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateMyShopStorefront } from "@/services/shop/shop.services";
import { ShopSummary } from "@/types";
import { ExternalLink, Save, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function SellerStorefrontClient({
  storefront,
}: {
  storefront: ShopSummary;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    shopName: storefront.shopName || storefront.name || "",
    shopSlug: storefront.shopSlug || "",
    shopBio: storefront.shopBio || "",
    shopLogoUrl: storefront.shopLogoUrl || "",
    shopBannerUrl: storefront.shopBannerUrl || "",
    shopBannerTitle: storefront.shopBannerTitle || "",
    shopBannerSubtitle: storefront.shopBannerSubtitle || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateMyShopStorefront(form);
      if (!res.success) {
        toast.error(res.message || "Could not update shop storefront");
        return;
      }
      toast.success("Shop storefront saved! Changes are live on your shop page.");
      if (res.data?.shopSlug) {
        setForm((prev) => ({ ...prev, shopSlug: res.data.shopSlug }));
      }
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const livePreviewBanner =
    form.shopBannerUrl ||
    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1400&q=80";

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        eyebrow="Dedicated Shop Landing Page"
        title="Shop Storefront & Banner"
        description="Customize the hero banner, headline, logo, and URL slug for your public /shop/<shop_slug> landing page."
      >
        {form.shopSlug && (
          <Link href={`/shop/${form.shopSlug}`} target="_blank">
            <Button variant="outline">
              <ExternalLink className="h-4 w-4" />
              View /shop/{form.shopSlug}
            </Button>
          </Link>
        )}
      </ManagementPageHeader>

      {/* Live Banner Preview */}
      <div className="relative overflow-hidden rounded-2xl bg-dark-surface text-dark-surface-foreground shadow-md">
        <img
          src={livePreviewBanner}
          alt="Live Banner Preview"
          className="h-52 w-full object-cover sm:h-64"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-surface/85 via-dark-surface/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center p-4 sm:p-10">
          <div className="mb-2 flex items-center gap-2.5">
            {form.shopLogoUrl ? (
              <img
                src={form.shopLogoUrl}
                alt="Logo preview"
                className="h-8 w-8 rounded-full border border-white/40 object-cover sm:h-9 sm:w-9"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 sm:h-9 sm:w-9">
                <Store className="h-4 w-4 text-accent" />
              </div>
            )}
            <span className="truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-accent sm:text-xs">
              {form.shopName || "Your Shop Name"}
            </span>
          </div>
          <h2 className="font-editorial max-w-xl text-xl font-semibold sm:text-3xl">
            {form.shopBannerTitle ||
              "Clothing That Defines Your Everyday Look"}
          </h2>
          <p className="mt-1.5 line-clamp-2 max-w-md text-xs text-dark-surface-foreground/80 sm:mt-2">
            {form.shopBannerSubtitle ||
              form.shopBio ||
              "Upload your custom banner and headline below to preview your shop landing page."}
          </p>
        </div>
        <span className="absolute top-3 right-3 rounded-full bg-dark-surface/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent backdrop-blur-sm sm:px-3">
          Live Preview
        </span>
      </div>

      {/* Storefront Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="surface-card space-y-6 rounded-2xl p-4 sm:p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Shop Name *
            </label>
            <Input
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              placeholder="e.g. Kova Studio"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Dedicated Shop URL Slug
            </label>
            <div className="flex items-center">
              <span className="inline-flex h-10 items-center rounded-l-lg border border-r-0 border-input bg-secondary px-3 font-mono text-xs text-muted-foreground">
                /shop/
              </span>
              <Input
                value={form.shopSlug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    shopSlug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "-"),
                  })
                }
                placeholder="kova-studio"
                className="rounded-l-none font-mono"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Hero Banner Headline
            </label>
            <Input
              value={form.shopBannerTitle}
              onChange={(e) =>
                setForm({ ...form, shopBannerTitle: e.target.value })
              }
              placeholder="Clothing That Defines Your Everyday Look"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Hero Banner Subtitle
            </label>
            <Input
              value={form.shopBannerSubtitle}
              onChange={(e) =>
                setForm({ ...form, shopBannerSubtitle: e.target.value })
              }
              placeholder="Small-batch organic tees & architectural outerwear..."
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Shop Bio / Story
          </label>
          <Textarea
            value={form.shopBio}
            onChange={(e) => setForm({ ...form, shopBio: e.target.value })}
            placeholder="Describe your clothing label, fabric quality, and craft..."
          />
        </div>

        <div className="grid gap-6 border-t border-border pt-5 lg:grid-cols-2">
          <ImageUploader
            folder="banners"
            label="Shop Hero Banner Image (Wide 16:9 recommended)"
            multiple={false}
            values={form.shopBannerUrl ? [form.shopBannerUrl] : []}
            onChange={(urls) =>
              setForm({ ...form, shopBannerUrl: urls[0] || "" })
            }
          />

          <ImageUploader
            folder="logos"
            label="Shop Logo / Emblem (Optional)"
            multiple={false}
            values={form.shopLogoUrl ? [form.shopLogoUrl] : []}
            onChange={(urls) =>
              setForm({ ...form, shopLogoUrl: urls[0] || "" })
            }
          />
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <Button type="submit" size="lg" disabled={saving} className="w-full sm:w-auto">
            <Save className="h-4 w-4" />
            {saving ? "Saving Storefront..." : "Save Storefront Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
