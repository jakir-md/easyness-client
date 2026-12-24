"use client";

import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import Modal from "@/components/shared/elements/Modal";
import ImageUploader from "@/components/shared/ImageUploader";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Column, ManagementTable } from "@/components/shared/ManagementTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createBanner,
  deleteBanner,
  updateBanner,
} from "@/services/banner/banner.services";
import { Banner } from "@/types";
import { ExternalLink, Link as LinkIcon, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

const DEFAULT_FORM = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "/products",
  ctaLabel: "Shop Now",
  position: "HERO" as "HERO" | "PROMO_BOTTOM",
  sortOrder: "0",
  isActive: true,
};

export default function BannersManagementClient({
  banners,
}: {
  banners: Banner[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || "",
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl,
      ctaLabel: banner.ctaLabel || "Shop Now",
      position: banner.position,
      sortOrder: String(banner.sortOrder ?? 0),
      isActive: banner.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl) {
      toast.error("Please upload a banner image or paste an image URL");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        imageUrl: form.imageUrl,
        linkUrl: form.linkUrl,
        ctaLabel: form.ctaLabel,
        position: form.position,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };

      const res = editing
        ? await updateBanner(editing.id, payload)
        : await createBanner(payload);

      if (!res.success) {
        toast.error(res.message || "Could not save banner");
        return;
      }

      toast.success(editing ? "Banner updated" : "Banner published to homepage");
      setModalOpen(false);
      startTransition(() => router.refresh());
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await deleteBanner(deleting.id);
      if (!res.success) {
        toast.error(res.message || "Could not delete banner");
        return;
      }
      toast.success("Banner deleted");
      setDeleting(null);
      startTransition(() => router.refresh());
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Banner>[] = [
    {
      header: "Banner",
      accessor: (row) => (
        <div className="flex items-center gap-3.5">
          <img
            src={row.imageUrl}
            alt={row.title}
            className="h-12 w-22 shrink-0 rounded-lg bg-secondary object-cover"
          />
          <div className="min-w-0">
            <p className="max-w-[240px] truncate font-semibold text-foreground">
              {row.title}
            </p>
            <p className="max-w-[240px] truncate text-xs text-muted-foreground">
              CTA: &ldquo;{row.ctaLabel}&rdquo;
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Attached Link",
      accessor: (row) => (
        <a
          href={row.linkUrl}
          target={row.linkUrl.startsWith("http") ? "_blank" : undefined}
          rel={row.linkUrl.startsWith("http") ? "noreferrer" : undefined}
          className="inline-flex max-w-[200px] items-center gap-1 truncate font-mono text-xs text-primary hover:underline"
        >
          <LinkIcon className="h-3 w-3 shrink-0" />
          <span className="truncate">{row.linkUrl}</span>
          {row.linkUrl.startsWith("http") && (
            <ExternalLink className="h-3 w-3 shrink-0" />
          )}
        </a>
      ),
    },
    {
      header: "Placement",
      accessor: (row) => (
        <span className="rounded-md bg-secondary px-2 py-1 text-[11px] font-semibold text-ink-secondary">
          {row.position === "HERO" ? "Hero Slider" : "Bottom Promo"}
        </span>
      ),
    },
    {
      header: "Order",
      accessor: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          #{row.sortOrder}
        </span>
      ),
    },
    {
      header: "Status",
      accessor: (row) => (
        <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
      ),
    },
  ];

  return (
    <div>
      <ManagementPageHeader
        eyebrow="Homepage Merchandising"
        title="Platform Landing Banners"
        description="Upload hero slider and promotional banners for the main landing page and attach custom destination links."
        action={{ label: "Upload Banner", icon: Plus, onClick: openCreate }}
      />

      <ManagementTable
        data={banners}
        columns={columns}
        getRowKey={(r) => r.id}
        onEdit={openEdit}
        onDelete={(row) => setDeleting(row)}
        isRefreshing={isPending}
        emptyMessage="No banners uploaded yet. Click 'Upload Banner' to publish your homepage hero."
      />

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? "Edit Platform Banner" : "Upload Platform Banner"}
        description="Attach any internal path (e.g. /shop/kova-studio, /products?category=summer-linen) or external https:// link."
        className="sm:max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <ImageUploader
            folder="banners"
            label="Banner Image (Wide 16:9 recommended) *"
            multiple={false}
            values={form.imageUrl ? [form.imageUrl] : []}
            onChange={(urls) => setForm({ ...form, imageUrl: urls[0] || "" })}
          />

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Banner Headline *
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Clothing That Defines Your Everyday Look"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Subtitle (Optional)
            </label>
            <Textarea
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="Short description overlaid on the banner..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Attached Link URL *
              </label>
              <Input
                value={form.linkUrl}
                onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                placeholder="/shop/kova-studio or https://..."
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                CTA Button Text *
              </label>
              <Input
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                placeholder="Shop Now"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Placement
              </label>
              <select
                value={form.position}
                onChange={(e) =>
                  setForm({
                    ...form,
                    position: e.target.value as "HERO" | "PROMO_BOTTOM",
                  })
                }
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
              >
                <option value="HERO">Main Hero Banner (Top Slider)</option>
                <option value="PROMO_BOTTOM">Bottom Promo Banner</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Display Order
              </label>
              <Input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: e.target.value })
                }
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm({ ...form, isActive: e.target.checked })
              }
              className="h-4 w-4 accent-primary"
            />
            Active on Homepage
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? "Saving..." : editing ? "Update Banner" : "Publish Banner"}
            </Button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmationDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.title}
        isDeleting={saving}
      />
    </div>
  );
}
