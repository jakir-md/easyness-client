import CheckoutClient from "@/components/modules/checkout/CheckoutClient";
import { getMyAddresses } from "@/services/address/address.services";
import { getCart } from "@/services/cart/cart.services";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const [cartRes, addrRes] = await Promise.all([getCart(), getMyAddresses()]);

  const cart = cartRes?.data || {
    items: [],
    summary: {
      itemCount: 0,
      subtotal: 0,
      shippingFee: 0,
      freeShippingThreshold: 3000,
      totalAmount: 0,
    },
  };

  return (
    <CheckoutClient
      initialCart={cart}
      initialAddresses={addrRes?.data || []}
    />
  );
}
