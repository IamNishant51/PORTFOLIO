"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

interface ActHeaderProps {
  actNumber?: string;
  label?: string;
  coordinates?: string;
  headlineRegular: string;
  headlineItalic: string;
  headlineSuffix?: string;
  sub?: string;
  className?: string;
}

export function ActHeader({
  headlineRegular,
  headlineItalic,
  headlineSuffix = "",
  sub,
  className = "",
}: ActHeaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      // Display title: per-line clip-path wipe (compositor-only, no y travel)
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { opacity: 0, clipPath: "inset(0 0 100% 0)" },
          {
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.7,
            ease: "expo.out",
            delay: 0.08,
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // Subtitle
      if (subRef.current) {
        gsap.fromTo(
          subRef.current,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "expo.out",
            delay: 0.16,
            clearProps: "transform",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className={`flex flex-col gap-6 ${className}`}>
      {/* Display headline: display-xl with one italic word */}
      <div className="flex flex-col gap-4">
        <h2 ref={titleRef} className="display-xl text-ink font-normal">
          {headlineRegular}
          <em className="font-serif">{headlineItalic}</em>
          {headlineSuffix}
        </h2>
        {sub && (
          <p ref={subRef} className="body-editorial text-body">
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}
