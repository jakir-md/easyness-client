"use client";

import { dispatchCartAddedNotice } from "@/components/shared/CartAddedPill";
import {
  addToCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/services/cart/cart.services";
import { CartData } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const CART_QUERY_KEY = ["cart"];

const EMPTY_CART: CartData = {
  items: [],
  summary: {
    itemCount: 0,
    subtotal: 0,
    shippingFee: 0,
    freeShippingThreshold: 3000,
    totalAmount: 0,
  },
};

export function useCart() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data, isPending, refetch } = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await getCart();
        if (res?.data && Array.isArray(res.data.items) && res.data.summary) {
          return res.data as CartData;
        }
        return EMPTY_CART;
      } catch {
        return EMPTY_CART;
      }
    },
  });

  const addMutation = useMutation({
    mutationFn: ({
      productId,
      quantity,
    }: {
      productId: string;
      quantity?: number;
      silent?: boolean;
    }) => addToCart(productId, quantity ?? 1),
    onSuccess: (res, variables) => {
      if (res?.status === 401) {
        toast.info("Please sign in to add items to your bag");
        const currentUrl = window.location.pathname + window.location.search;
        router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
        return;
      }
      if (!res?.success) {
        toast.error(res?.message || "Could not add item to bag");
        return;
      }
      queryClient.setQueryData(CART_QUERY_KEY, res.data);
      if (!variables?.silent) {
        dispatchCartAddedNotice("Added to cart");
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      updateCartItem(itemId, quantity),
    onSuccess: (res) => {
      if (!res?.success) {
        toast.error(res?.message || "Could not update quantity");
        return;
      }
      queryClient.setQueryData(CART_QUERY_KEY, res.data);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: string) => removeCartItem(itemId),
    onSuccess: (res) => {
      if (!res?.success) {
        toast.error(res?.message || "Could not remove item");
        return;
      }
      queryClient.setQueryData(CART_QUERY_KEY, res.data);
      toast.success("Item removed from bag");
    },
  });

  return {
    cart: data ?? EMPTY_CART,
    isPending,
    refetch,
    addToCart: addMutation.mutateAsync,
    isAdding: addMutation.isPending,
    updateQuantity: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    removeItem: removeMutation.mutateAsync,
    isRemoving: removeMutation.isPending,
  };
}
