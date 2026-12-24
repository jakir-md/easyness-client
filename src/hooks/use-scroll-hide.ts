"use client";

import { useEffect, useRef, useState } from "react";

interface UseScrollHideOptions {
  disabled?: boolean;
  resetKey?: string;
  threshold?: number;
  topOffset?: number;
}

/**
 * Tracks vertical scroll direction with hysteresis and overscroll guards
 * so mobile headers and bottom bars hide/reveal smoothly without flickering.
 */
export function useScrollHide({
  disabled = false,
  resetKey = "",
  threshold = 14,
  topOffset = 56,
}: UseScrollHideOptions = {}) {
  const [hidden, setHidden] = useState(false);
  const anchorYRef = useRef(0);
  const hiddenRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    hiddenRef.current = false;
    setHidden(false);
    anchorYRef.current = typeof window !== "undefined" ? window.scrollY : 0;
  }, [resetKey, disabled]);

  useEffect(() => {
    if (disabled) return;

    anchorYRef.current = window.scrollY;

    const update = () => {
      rafRef.current = null;

      const currentY = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      // Ignore negative overscroll at the top
      if (currentY <= topOffset) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
        anchorYRef.current = Math.max(0, currentY);
        return;
      }

      // Ignore elastic rubber-band bounce at the very bottom of the page
      if (maxScroll > 0 && currentY >= maxScroll - 4) {
        anchorYRef.current = currentY;
        return;
      }

      const delta = currentY - anchorYRef.current;

      if (delta >= threshold) {
        if (!hiddenRef.current) {
          hiddenRef.current = true;
          setHidden(true);
        }
        anchorYRef.current = currentY;
      } else if (delta <= -threshold) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
        anchorYRef.current = currentY;
      }
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [disabled, threshold, topOffset]);

  return disabled ? false : hidden;
}
