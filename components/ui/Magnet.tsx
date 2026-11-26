"use client";

import React, { useEffect, useRef } from "react";

interface MagnetProps {
  children: React.ReactNode;
  padding?: number;
  disabled?: boolean;
  magnetStrength?: number;
  className?: string;
}

/**
 * React Bits Magnet micro-interaction: subtly pulls interactive elements
 * toward fine pointers and resets on leave. Respects reduced-motion.
 */
export function Magnet({
  children,
  padding = 48,
  disabled = false,
  magnetStrength = 4,
  className = "",
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return;
    }

    let wasActive = false;

    const handleMouseMove = (e: MouseEvent) => {
      const el = ref.current;
      const inner = innerRef.current;
      if (!el || !inner) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.abs(cx - e.clientX);
      const dy = Math.abs(cy - e.clientY);

      if (dx < rect.width / 2 + padding && dy < rect.height / 2 + padding) {
        if (!wasActive) {
          inner.style.transition = "transform var(--dur-fast) var(--ease-smooth)";
          wasActive = true;
        }
        inner.style.transform = `translate3d(${(e.clientX - cx) / magnetStrength}px, ${(e.clientY - cy) / magnetStrength}px, 0)`;
      } else if (wasActive) {
        wasActive = false;
        inner.style.transition = "transform var(--dur-spring) var(--ease-snappy)";
        inner.style.transform = "translate3d(0, 0, 0)";
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [padding, disabled, magnetStrength]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
