"use client";

import React, { useEffect, useRef } from "react";
import { gsap, onPageVisible, SplitText } from "@/lib/gsap";

interface RevealProps {
  children: React.ReactNode;
  delay?: number; // seconds
  className?: string;
  as?: React.ElementType;
  /**
   * rise: fades up. lines: display type rises out of a mask line by line (put it on the heading itself).
   * plate: artwork unmasks from the bottom while the image settles back.
   */
  mode?: "rise" | "lines" | "plate";
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Component = "div",
  mode = "rise",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.set(el, { opacity: 0 });
    });

    const start = () => {
      const enter = () => ({
        delay,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });

      if (mode === "lines") {
        gsap.set(el, { opacity: 1 });
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.lines, {
              ...enter(),
              yPercent: 120,
              duration: 1,
              stagger: 0.09,
              // Hand wrapping back to the browser once it has landed
              onComplete: () => split.revert(),
            }),
        });
        return;
      }

      if (mode === "plate") {
        gsap.set(el, { opacity: 1 });
        gsap
          .timeline(enter())
          .fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath" }
          )
          .fromTo(
            el.querySelector("img"),
            { scale: 1.22 },
            { scale: 1, duration: 1.4, ease: "expo.out", clearProps: "transform" },
            0.25
          );
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 0, y: 24 },
        { ...enter(), opacity: 1, y: 0, duration: 0.7, clearProps: "transform" }
      );
    };
    const cancel = onPageVisible(() => ctx.add(start));

    return () => {
      cancel();
      ctx.revert();
    };
  }, [delay, mode]);

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}
