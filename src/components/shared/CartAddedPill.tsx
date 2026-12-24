"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export const CART_ADDED_EVENT = "easyness:cart-added";

export function dispatchCartAddedNotice(message = "Added to cart") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(CART_ADDED_EVENT, { detail: { message } }),
  );
}

export default function CartAddedPill() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("Added to cart");
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };

    const handleAdded = (event: Event) => {
      const custom = event as CustomEvent<{ message?: string }>;
      clearTimers();
      setMessage(custom.detail?.message || "Added to cart");
      setMounted(true);

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => {
          setVisible(true);
        });
      });

      hideTimerRef.current = setTimeout(() => {
        setVisible(false);
        unmountTimerRef.current = setTimeout(() => {
          setMounted(false);
        }, 260);
      }, 2000);
    };

    window.addEventListener(CART_ADDED_EVENT, handleAdded);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, handleAdded);
      clearTimers();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed top-3 left-1/2 z-[60] -translate-x-1/2 transition-all duration-250 ease-out ${
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "-translate-y-3 scale-95 opacity-0"
      }`}
    >
      <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border/20 bg-dark-surface/95 px-3 py-1.5 text-[11px] font-medium text-dark-surface-foreground shadow-lg backdrop-blur-md sm:text-xs">
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success/20 text-success">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
        <span className="whitespace-nowrap">{message}</span>
        <span className="h-3 w-px bg-dark-surface-foreground/20" />
        <Link
          href="/cart"
          onClick={() => setVisible(false)}
          className="whitespace-nowrap font-semibold text-primary hover:underline"
        >
          View
        </Link>
      </div>
    </div>
  );
}
