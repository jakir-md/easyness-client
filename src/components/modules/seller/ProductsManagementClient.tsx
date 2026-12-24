"use client";

import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import Modal from "@/components/shared/elements/Modal";
import ImageUploader from "@/components/shared/ImageUploader";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Column, ManagementTable } from "@/components/shared/ManagementTable";
import StatusBadge from "@/components/shared/StatusBadge";
import TablePagination from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/services/product/product.services";
import { Category, PaginationMeta, Product } from "@/types";
import { productFormSchema } from "@/zod/product.validation";
import { Plus, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

interface ProductsManagementClientProps {
  products: Product[];
  meta: PaginationMeta;
  categories: Category[];
  mode: "SELLER" | "ADMIN";
  initialSearch: string;
}

const DEFAULT_FORM = {
  title: "",
  categoryId: "",
  shortDescription: "",
  description: "",
  price: "",
  compareAtPrice: "",
  stock: "10",
  sku: "",
  images: [] as string[],
  featured: false,
  isActive: true,
};

export default function ProductsManagementClient({
  products,
  meta,
  categories,
  mode,
  initialSearch,
}: ProductsManagementClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const refreshPage = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) params.set("searchTerm", searchTerm.trim());
    else params.delete("searchTerm");
    params.set("page", "1");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  const openCreate = () => {
    setEditing(null);
    setFieldErrors({});
    setForm({
      ...DEFAULT_FORM,
      categoryId: categories[0]?.id || "",
    });
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setFieldErrors({});
    setForm({
      title: product.title,
      categoryId: product.categoryId,
      shortDescription: product.shortDescription || "",
      description: product.description,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice
        ? String(product.compareAtPrice)
        : "",
      stock: String(product.stock),
      sku: product.sku || "",
      images: product.images || [],
      featured: product.featured,
      isActive: product.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = productFormSchema.safeParse({
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock),
    });

    if (!parsed.success) {
      const errMap: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || "form");
        if (!errMap[key]) errMap[key] = issue.message;
      });
      setFieldErrors(errMap);
      toast.error("Please fix the highlighted fields");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const payload = {
        ...parsed.data,
        compareAtPrice: parsed.data.compareAtPrice || null,
      };
      const res = editing
        ? await updateProduct(editing.id, payload)
        : await createProduct(payload);

      if (!res.success) {
        toast.error(res.message || "Could not save product");
        return;
      }

      toast.success(editing ? "Product updated" : "Product published");
      setModalOpen(false);
      refreshPage();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSubmitting(true);
    try {
      const res = await deleteProduct(deleting.id);
      if (!res.success) {
        toast.error(res.message || "Failed to delete product");
        return;
      }
      toast.success(res.message || "Product removed");
      setDeleting(null);
      refreshPage();
    } finally {
      setSubmitting(false);
    }
  };

  const columns: Column<Product>[] = [
    {
      header: "Product",
      sortKey: "title",
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={
              row.images?.[0] ||
              "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=160&q=80"
            }
            alt={row.title}
            className="h-11 w-11 shrink-0 rounded-xl bg-secondary object-cover"
          />
          <div className="min-w-0">
            <p className="max-w-[240px] truncate font-semibold text-foreground">
              {row.title}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.category?.name}
              {mode === "ADMIN" && row.seller?.shopName
                ? ` · ${row.seller.shopName}`
                : ""}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Price",
      sortKey: "price",
      accessor: (row) => (
        <span className="font-semibold text-primary">
          {formatCurrency(row.price)}
        </span>
      ),
    },
    {
      header: "Stock",
      sortKey: "stock",
      accessor: (row) => (
        <span
          className={`font-semibold ${
            row.stock === 0
              ? "text-destructive"
              : row.stock <= 5
                ? "text-warning"
                : "text-foreground"
          }`}
        >
          {row.stock}
        </span>
      ),
    },
    {
      header: "Sold",
      sortKey: "soldCount",
      accessor: (row) => row.soldCount,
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
        eyebrow={mode === "ADMIN" ? "Catalog Oversight" : "Seller Inventory"}
        title={mode === "ADMIN" ? "All Boutique Products" : "My Products"}
        description={
          mode === "ADMIN"
            ? "Monitor and moderate all products across independent ateliers."
            : "Create, edit, and manage stock for your own storefront listings."
        }
        action={{ label: "Add Product", icon: Plus, onClick: openCreate }}
      >
        <form onSubmit={handleSearch} className="relative w-full sm:w-auto">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 sm:w-56"
          />
        </form>
      </ManagementPageHeader>

      <ManagementTable
        data={products}
        columns={columns}
        getRowKey={(r) => r.id}
        onView={(row) => router.push(`/products/${row.slug}`)}
        onEdit={openEdit}
        onDelete={(row) => setDeleting(row)}
        isRefreshing={isPending}
        emptyMessage="No products found. Click 'Add Product' to create your first listing."
      />

      <TablePagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        totalItems={meta.total}
      />

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? "Edit Product" : "Add New Product"}
        description="Fill in product details, pricing, stock, and imagery."
        className="sm:max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Product Title *
              </label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Kyoto Stoneware Carafe"
                required
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-destructive">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Category *
              </label>
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                required
                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <p className="mt-1 text-xs text-destructive">
                  {fieldErrors.categoryId}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Price (৳) *
              </label>
              <Input
                type="number"
                min={1}
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
              {fieldErrors.price && (
                <p className="mt-1 text-xs text-destructive">
                  {fieldErrors.price}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Compare At (৳)
              </label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.compareAtPrice}
                onChange={(e) =>
                  setForm({ ...form, compareAtPrice: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Stock *
              </label>
              <Input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                SKU
              </label>
              <Input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="EZ-101"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Short Summary
            </label>
            <Input
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              placeholder="One-line editorial highlight shown on product cards"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Full Description *
            </label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe materials, dimensions, care instructions..."
              required
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div>
            <ImageUploader
              folder="products"
              values={form.images}
              onChange={(urls) => setForm({ ...form, images: urls })}
            />
            {fieldErrors.images && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.images}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-primary"
              />
              Published (Visible in Store)
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="h-4 w-4 accent-primary"
              />
              Featured on Homepage
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting
                ? "Saving..."
                : editing
                  ? "Update Product"
                  : "Publish Product"}
            </Button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmationDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.title}
        isDeleting={submitting}
      />
    </div>
  );
}
