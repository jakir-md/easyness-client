"use client";

import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import Modal from "@/components/shared/elements/Modal";
import EmptyState from "@/components/shared/EmptyState";
import ManagementPageHeader from "@/components/shared/ManagementPageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createAddress,
  deleteAddress,
  updateAddress,
} from "@/services/address/address.services";
import { Address } from "@/types";
import { Edit, MapPin, Plus, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function AddressesClient({
  addresses,
}: {
  addresses: Address[];
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState<Address | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    label: "Home",
    recipientName: "",
    phone: "",
    street: "",
    city: "Dhaka",
    postalCode: "",
    country: "Bangladesh",
    isDefault: false,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      label: "Home",
      recipientName: "",
      phone: "",
      street: "",
      city: "Dhaka",
      postalCode: "",
      country: "Bangladesh",
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    setForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = editing
        ? await updateAddress(editing.id, form)
        : await createAddress(form);
      if (!res.success) {
        toast.error(res.message || "Could not save address");
        return;
      }
      toast.success(editing ? "Address updated" : "Address added");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await deleteAddress(deleting.id);
      if (!res.success) {
        toast.error(res.message || "Failed to delete");
        return;
      }
      toast.success("Address deleted");
      setDeleting(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <ManagementPageHeader
        eyebrow="Delivery Book"
        title="Saved Addresses"
        description="Manage shipping destinations for faster one-click checkout."
        action={{ label: "Add Address", icon: Plus, onClick: openCreate }}
      />

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No Saved Addresses Yet"
          description="Save your home or office delivery details to breeze through checkout."
          actionLabel="Add First Address"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="surface-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                      <Star className="h-3 w-3 fill-accent text-accent" />
                      Default
                    </span>
                  )}
                </div>
                <p className="mt-2 font-semibold text-foreground">
                  {addr.recipientName}
                </p>
                <p className="mt-1 text-sm text-ink-secondary">{addr.street}</p>
                <p className="text-sm text-ink-secondary">
                  {addr.city}, {addr.postalCode}, {addr.country}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {addr.phone}
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-border pt-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openEdit(addr)}
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive-soft"
                  onClick={() => setDeleting(addr)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Shipping Address" : "Add Shipping Address"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Label
              </label>
              <Input
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Recipient Name
              </label>
              <Input
                value={form.recipientName}
                onChange={(e) =>
                  setForm({ ...form, recipientName: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Phone
              </label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                City
              </label>
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Street Address
            </label>
            <Input
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Postal Code
              </label>
              <Input
                value={form.postalCode}
                onChange={(e) =>
                  setForm({ ...form, postalCode: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Country
              </label>
              <Input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                required
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) =>
                setForm({ ...form, isDefault: e.target.checked })
              }
              className="h-4 w-4 accent-primary"
            />
            Set as default shipping address
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Address"}
            </Button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmationDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.label}
        isDeleting={saving}
      />
    </div>
  );
}
