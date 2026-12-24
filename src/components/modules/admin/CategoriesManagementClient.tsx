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
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/services/category/category.services";
import { Category } from "@/types";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

interface CategoriesManagementClientProps {
  categories: Category[];
  eyebrow?: string;
  title?: string;
  description?: string;
}

export default function CategoriesManagementClient({
  categories,
  eyebrow = "Taxonomy",
  title = "Store Categories",
  description = "Organize boutique collections and control storefront navigation departments.",
}: CategoriesManagementClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
    isActive: true,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", imageUrl: "", isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description || "",
      imageUrl: cat.imageUrl || "",
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = editing
        ? await updateCategory(editing.id, form)
        : await createCategory(form);

      if (!res.success) {
        toast.error(res.message || "Operation failed");
        return;
      }

      toast.success(editing ? "Category updated" : "Category created");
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
      const res = await deleteCategory(deleting.id);
      if (!res.success) {
        toast.error(res.message || "Could not delete category");
        return;
      }
      toast.success("Category deleted");
      setDeleting(null);
      startTransition(() => router.refresh());
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<Category>[] = [
    {
      header: "Department",
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={
              row.imageUrl ||
              "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=160&q=80"
            }
            alt={row.name}
            className="h-10 w-10 rounded-xl bg-secondary object-cover"
          />
          <div>
            <p className="font-semibold text-foreground">{row.name}</p>
            <p className="font-mono text-xs text-muted-foreground">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Description",
      accessor: (row) => (
        <span className="line-clamp-1 max-w-xs text-xs text-ink-secondary">
          {row.description || "—"}
        </span>
      ),
    },
    {
      header: "Products",
      accessor: (row) => row._count?.products ?? 0,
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
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={{ label: "Add Category", icon: Plus, onClick: openCreate }}
      />

      <ManagementTable
        data={categories}
        columns={columns}
        getRowKey={(r) => r.id}
        onEdit={openEdit}
        onDelete={(row) => setDeleting(row)}
        isRefreshing={isPending}
        emptyMessage="No categories created yet."
      />

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? "Edit Category" : "Create Category"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Category Name *
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Artisan Ceramics"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Description
            </label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Short summary for this department..."
            />
          </div>

          <ImageUploader
            folder="categories"
            label="Cover Image"
            multiple={false}
            values={form.imageUrl ? [form.imageUrl] : []}
            onChange={(urls) => setForm({ ...form, imageUrl: urls[0] || "" })}
          />

          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm({ ...form, isActive: e.target.checked })
              }
              className="h-4 w-4 accent-primary"
            />
            Active on storefront
          </label>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmationDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.name}
        isDeleting={saving}
      />
    </div>
  );
}
