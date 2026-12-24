"use client";

import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import EmptyState from "@/components/shared/EmptyState";
import PaymentLogos from "@/components/shared/PaymentLogos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";
import { createAddress } from "@/services/address/address.services";
import { removeCartItem, updateCartItem } from "@/services/cart/cart.services";
import { createCheckoutOrder } from "@/services/order/order.services";
import { Address, CartData, CartItem } from "@/types";
import { useQueryClient } from "@tanstack/react-query";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface CheckoutClientProps {
  initialCart: CartData;
  initialAddresses: Address[];
}

export default function CheckoutClient({
  initialCart,
  initialAddresses,
}: CheckoutClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [cart, setCart] = useState<CartData>(initialCart);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<CartItem | null>(null);
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const defaultAddr =
    initialAddresses.find((a) => a.isDefault) || initialAddresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr?.id || "new",
  );
  const [paymentMethod, setPaymentMethod] = useState<"SSLCOMMERZ" | "COD">(
    "SSLCOMMERZ",
  );
  const [shippingNote, setShippingNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // New inline address fields
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    recipientName: "",
    phone: "",
    street: "",
    city: "Dhaka",
    postalCode: "",
    country: "Bangladesh",
    saveForLater: true,
  });

  const handleQuantityChange = async (itemId: string, nextQty: number) => {
    if (nextQty < 1) return;
    setBusyItemId(itemId);
    try {
      const res = await updateCartItem(itemId, nextQty);
      if (!res?.success || !res.data) {
        toast.error(res?.message || "Could not update quantity");
        return;
      }
      setCart(res.data);
      queryClient.setQueryData(["cart"], res.data);
    } finally {
      setBusyItemId(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!deletingItem) return;
    setBusyItemId(deletingItem.id);
    try {
      const res = await removeCartItem(deletingItem.id);
      if (!res?.success || !res.data) {
        toast.error(res?.message || "Could not remove item");
        return;
      }
      setCart(res.data);
      queryClient.setQueryData(["cart"], res.data);
      setDeletingItem(null);
      toast.success("Item removed from order");
    } finally {
      setBusyItemId(null);
    }
  };

  if (!cart.items.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to Check Out"
          description="Your bag is currently empty. Add items from the catalog before proceeding to checkout."
          actionLabel="Browse Store"
          actionHref="/products"
        />
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      let payload: Record<string, any> = { shippingNote };

      if (selectedAddressId === "new") {
        if (
          !newAddress.recipientName ||
          !newAddress.phone ||
          !newAddress.street ||
          !newAddress.city ||
          !newAddress.postalCode
        ) {
          toast.error("Please fill in all required shipping address fields");
          setSubmitting(false);
          return;
        }

        if (newAddress.saveForLater) {
          const savedRes = await createAddress({
            label: newAddress.label,
            recipientName: newAddress.recipientName,
            phone: newAddress.phone,
            street: newAddress.street,
            city: newAddress.city,
            postalCode: newAddress.postalCode,
            country: newAddress.country,
            isDefault: addresses.length === 0,
          });
          if (savedRes.success && savedRes.data) {
            setAddresses((prev) => [savedRes.data, ...prev]);
          }
        }

        payload = {
          shippingName: newAddress.recipientName,
          shippingPhone: newAddress.phone,
          shippingStreet: newAddress.street,
          shippingCity: newAddress.city,
          shippingPostalCode: newAddress.postalCode,
          shippingNote,
          paymentMethod,
        };
      } else {
        payload = { addressId: selectedAddressId, shippingNote, paymentMethod };
      }

      const res = await createCheckoutOrder(payload);
      if (!res.success || !res.data?.order) {
        toast.error(res.message || "Could not complete checkout");
        setSubmitting(false);
        return;
      }

      queryClient.invalidateQueries({ queryKey: ["cart"] });

      if (paymentMethod === "COD") {
        toast.success("Order placed with Cash on Delivery!");
        router.push(`/dashboard/orders/${res.data.order.id}`);
        router.refresh();
        return;
      }

      if (!res.data?.gatewayUrl) {
        toast.error(res.message || "Could not start online payment session");
        setSubmitting(false);
        return;
      }

      toast.success("Redirecting to secure payment checkout...");
      window.location.href = res.data.gatewayUrl;
    } catch (err: any) {
      toast.error(err?.message || "Checkout failed");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl overflow-x-clip px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 sm:mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-hover">
          Secure Checkout
        </p>
        <h1 className="font-editorial mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
          Delivery &amp; Payment
        </h1>
      </div>

      <form
        onSubmit={handleCheckout}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8"
      >
        {/* Shipping Selection */}
        <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
          <div className="surface-card min-w-0 rounded-2xl p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl">
                <MapPin className="h-5 w-5 shrink-0 text-primary" />
                Shipping Destination
              </h2>
              {addresses.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setSelectedAddressId(
                      selectedAddressId === "new" ? addresses[0].id : "new",
                    )
                  }
                >
                  <Plus className="h-4 w-4" />
                  {selectedAddressId === "new"
                    ? "Use Saved Address"
                    : "New Address"}
                </Button>
              )}
            </div>

            {addresses.length > 0 && selectedAddressId !== "new" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const active = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full min-w-0 rounded-xl border p-4 text-left transition cursor-pointer ${
                        active
                          ? "border-primary bg-primary-soft/60 shadow-sm"
                          : "border-border bg-card hover:bg-secondary/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold uppercase tracking-wider text-primary">
                          {addr.label}
                        </span>
                        {active && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                        )}
                      </div>
                      <p className="mt-1.5 break-words text-sm font-semibold text-foreground">
                        {addr.recipientName}
                      </p>
                      <p className="mt-0.5 break-words text-xs text-ink-secondary">
                        {addr.street}, {addr.city} {addr.postalCode}
                      </p>
                      <p className="mt-1 break-words text-xs text-muted-foreground">
                        {addr.phone}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {(selectedAddressId === "new" || addresses.length === 0) && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Label
                  </label>
                  <Input
                    value={newAddress.label}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, label: e.target.value })
                    }
                    placeholder="Home / Office"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Recipient Full Name *
                  </label>
                  <Input
                    required
                    value={newAddress.recipientName}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        recipientName: e.target.value,
                      })
                    }
                    placeholder="Tanvir Hasan"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Phone Number *
                  </label>
                  <Input
                    required
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, phone: e.target.value })
                    }
                    placeholder="+88017..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    City *
                  </label>
                  <Input
                    required
                    value={newAddress.city}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, city: e.target.value })
                    }
                    placeholder="Dhaka"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Street Address *
                  </label>
                  <Input
                    required
                    value={newAddress.street}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, street: e.target.value })
                    }
                    placeholder="House 14, Road 7, Banani"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Postal Code *
                  </label>
                  <Input
                    required
                    value={newAddress.postalCode}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        postalCode: e.target.value,
                      })
                    }
                    placeholder="1213"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={newAddress.saveForLater}
                      onChange={(e) =>
                        setNewAddress({
                          ...newAddress,
                          saveForLater: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-primary"
                    />
                    Save this address to my account
                  </label>
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-border pt-5">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Delivery Note (Optional)
              </label>
              <Textarea
                value={shippingNote}
                onChange={(e) => setShippingNote(e.target.value)}
                placeholder="Gift wrapping request, gate instructions, preferred delivery hours..."
              />
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="surface-card min-w-0 space-y-4 rounded-2xl p-4 sm:p-6">
            <div>
              <h2 className="font-editorial flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl">
                <CreditCard className="h-5 w-5 shrink-0 text-primary" />
                Payment Method
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Choose how you would like to pay for your order
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Option 1: Online Payment */}
              <button
                type="button"
                onClick={() => setPaymentMethod("SSLCOMMERZ")}
                className={`flex w-full min-w-0 flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer ${
                  paymentMethod === "SSLCOMMERZ"
                    ? "border-primary bg-primary-soft/60 shadow-sm"
                    : "border-border bg-card hover:bg-secondary/50"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        paymentMethod === "SSLCOMMERZ"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-ink-secondary"
                      }`}
                    >
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <span className="truncate text-sm font-semibold text-foreground">
                      Online Payment
                    </span>
                  </div>
                  {paymentMethod === "SSLCOMMERZ" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  )}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                  Pay instantly via bKash, Nagad, Rocket, Visa, or Mastercard.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Secured by
                  </span>
                  <img
                    src="/images/payments/sslcommerz-logo.png"
                    alt="SSLCommerz"
                    className="h-4 w-auto object-contain"
                  />
                </div>
              </button>

              {/* Option 2: Cash on Delivery */}
              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`flex w-full min-w-0 flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer ${
                  paymentMethod === "COD"
                    ? "border-primary bg-primary-soft/60 shadow-sm"
                    : "border-border bg-card hover:bg-secondary/50"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        paymentMethod === "COD"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-ink-secondary"
                      }`}
                    >
                      <Banknote className="h-4 w-4" />
                    </span>
                    <span className="truncate text-sm font-semibold text-foreground">
                      Cash on Delivery
                    </span>
                  </div>
                  {paymentMethod === "COD" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  )}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                  Pay with cash when your parcel arrives at your doorstep. No
                  upfront payment required.
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-primary">
                  <Truck className="h-3.5 w-3.5 shrink-0" />
                  <span>Pay courier upon delivery</span>
                </div>
              </button>
            </div>

            {paymentMethod === "SSLCOMMERZ" && (
              <div className="border-t border-border pt-3.5">
                <PaymentLogos />
              </div>
            )}
          </div>
        </div>

        {/* Order Review */}
        <div className="min-w-0 lg:col-span-5">
          <div className="surface-card min-w-0 space-y-5 rounded-2xl p-4 sm:p-6 lg:sticky lg:top-28">
            <h2 className="font-editorial text-lg font-semibold text-foreground sm:text-xl">
              Order Items ({cart.summary.itemCount})
            </h2>

            <div className="max-h-96 space-y-4 overflow-y-auto pr-0.5">
              {cart.items.map((item) => {
                const isBusy = busyItemId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex min-w-0 items-start justify-between gap-2.5 border-b border-border/60 pb-3.5 text-sm last:border-b-0 last:pb-0 sm:gap-3 ${
                      isBusy ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
                      <img
                        src={
                          item.product.images[0] ||
                          "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=200&q=80"
                        }
                        alt={item.product.title}
                        className="h-12 w-12 shrink-0 rounded-xl bg-secondary object-cover sm:h-14 sm:w-14"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-semibold leading-snug text-foreground sm:text-sm">
                          {item.product.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
                          {formatCurrency(item.product.price)} each
                        </p>

                        {/* Inline Quantity Stepper + Remove */}
                        <div className="mt-2 flex items-center gap-2">
                          <div className="inline-flex items-center rounded-lg border border-border-strong bg-background">
                            <button
                              type="button"
                              disabled={item.quantity <= 1 || isBusy}
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center text-foreground transition hover:bg-secondary disabled:opacity-40 cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold text-foreground">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={
                                item.quantity >= item.product.stock || isBusy
                              }
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center text-foreground transition hover:bg-secondary disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeletingItem(item)}
                            aria-label="Remove item"
                            title="Remove item"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive-soft hover:text-destructive disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="shrink-0 text-xs font-semibold text-foreground sm:text-sm">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between gap-2 text-ink-secondary">
                <span>Subtotal</span>
                <span className="shrink-0">
                  {formatCurrency(cart.summary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-ink-secondary">
                <span>Courier Shipping</span>
                <span className="shrink-0">
                  {cart.summary.shippingFee === 0
                    ? "Complimentary"
                    : formatCurrency(cart.summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between gap-2 border-t border-border pt-3 text-base font-bold text-foreground sm:text-lg">
                <span>Payable Total</span>
                <span className="shrink-0 text-primary">
                  {formatCurrency(cart.summary.totalAmount)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="hidden h-auto min-h-12 w-full whitespace-normal rounded-xl px-4 py-3 text-center leading-snug md:inline-flex"
              disabled={submitting || busyItemId !== null}
            >
              {paymentMethod === "COD" ? (
                <>
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>
                    {submitting
                      ? "Placing Order..."
                      : `Place COD Order · ${formatCurrency(cart.summary.totalAmount)}`}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>
                    {submitting
                      ? "Proceeding to Payment..."
                      : `Pay ${formatCurrency(cart.summary.totalAmount)} Securely`}
                  </span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Fixed Phone Bottom Action Bar (replaces bottom nav on /checkout) */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-[0_-4px_20px_rgba(17,24,39,0.08)] md:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Payable Total
              </p>
              <p className="truncate text-lg font-bold text-primary">
                {formatCurrency(cart.summary.totalAmount)}
              </p>
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={submitting || busyItemId !== null}
              className="h-11 shrink-0 rounded-full px-5 text-sm"
            >
              {paymentMethod === "COD" ? (
                <>
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>{submitting ? "Placing..." : "Place COD Order"}</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{submitting ? "Redirecting..." : "Pay Securely"}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      <DeleteConfirmationDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        onConfirm={handleConfirmRemove}
        title="Remove Item from Order"
        itemName={deletingItem?.product.title}
        isDeleting={Boolean(deletingItem && busyItemId === deletingItem.id)}
      />
    </div>
  );
}
