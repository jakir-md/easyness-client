import CartClient from "@/components/modules/checkout/CartClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Bag",
};

export default function CartPage() {
  return <CartClient />;
}
