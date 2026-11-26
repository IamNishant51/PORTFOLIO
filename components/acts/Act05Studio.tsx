"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import { methodSteps } from "@/content/method";
import { timeline } from "@/content/timeline";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export function Act05Studio() {
  const sectionRef = useRef<HTMLElement>(null);
  const statsContainerRef = useRef<HTMLDivElement>(null);
  const methodContainerRef = useRef<HTMLDivElement>(null);
  const timelineContainerRef = useRef<HTMLDivElement>(null);

  const stat0Ref = useRef<HTMLSpanElement>(null);
  const stat1Ref = useRef<HTMLSpanElement>(null);
  const stat2Ref = useRef<HTMLSpanElement>(null);
  const stat3Ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const statsRefs = [stat0Ref, stat1Ref, stat2Ref, stat3Ref];
      const statsTargets = [
        { val: 10340, format: (n: number) => Math.round(n).toLocaleString() },
        { val: 4458, format: (n: number) => Math.round(n).toLocaleString() },
        { val: 3, format: (n: number) => Math.round(n).toString() },
        { val: 100, format: (n: number) => Math.round(n) + "%" },
      ];

      ScrollTrigger.create({
        trigger: statsContainerRef.current,
        start: "top 84%",
        onEnter: () => {
          statsTargets.forEach((item, idx) => {
            const targetEl = statsRefs[idx]?.current;
            if (!targetEl) return;
            const obj = { count: 0 };
            gsap.to(obj, {
              count: item.val,
              duration: 1.4,
              ease: "expo.out",
              onUpdate: () => {
                targetEl.textContent = item.format(obj.count);
              },
            });
          });
        },
        once: true,
      });

      if (methodContainerRef.current) {
        gsap.fromTo(
          methodContainerRef.current.children,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.7,
            ease: "expo.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: methodContainerRef.current,
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (timelineContainerRef.current) {
        gsap.fromTo(
          timelineContainerRef.current.children,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.09,
            duration: 0.7,
            ease: "expo.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: timelineContainerRef.current,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full py-24 sm:py-32 md:py-40 bg-paper-deep text-ink border-t border-b border-hairline overflow-hidden"
      aria-label="Act 05: The Studio"
    >
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-6 md:px-12 flex flex-col gap-16 md:gap-20">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="meta-label text-terracotta">THE STUDIO · PRACTICE</span>
            <h2 className="display-xl text-ink font-normal">
              How the work <em className="font-serif">gets made.</em>
            </h2>
          </div>
          <p className="lg:col-span-5 body-editorial text-body text-lg max-w-[54ch]">
            {profile.positioning}
          </p>
        </div>

        {/* 4 Stats — Hairline Editorial Columns */}
        <div
          ref={statsContainerRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8"
        >
          <div className="flex flex-col gap-2 pt-5 border-t border-hairline-strong">
            <span ref={stat0Ref} className="numeral text-ink tabular-nums">
              10,340
            </span>
            <span className="meta-label text-muted text-[0.6875rem]">
              COMMUNITY DOWNLOADS
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-5 border-t border-hairline-strong">
            <span ref={stat1Ref} className="numeral text-ink tabular-nums">
              4,458
            </span>
            <span className="meta-label text-muted text-[0.6875rem]">
              NPM DOWNLOADS
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-5 border-t border-hairline-strong">
            <span ref={stat2Ref} className="numeral text-ink tabular-nums">
              3
            </span>
            <span className="meta-label text-muted text-[0.6875rem]">
              SHIPPED TOOLS MAINTAINED
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-5 border-t border-hairline-strong">
            <span ref={stat3Ref} className="numeral text-ink tabular-nums">
              100%
            </span>
            <span className="meta-label text-muted text-[0.6875rem]">
              OWNERSHIP FROM DB TO MOTION
            </span>
          </div>
        </div>

        {/* Method: Editorial Typographic Columns (No generic boxed cards) */}
        <div className="flex flex-col gap-8 pt-2">
          <div className="flex items-center justify-between border-b border-hairline-strong pb-3">
            <span className="meta-label text-muted tracking-[0.2em]">
              METHOD · FOUR STEPS
            </span>
            <span className="meta-label text-muted text-[0.6875rem]">01 — 04</span>
          </div>

          <div
            ref={methodContainerRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10"
          >
            {methodSteps.map((step) => (
              <div
                key={step.step}
                className="group flex flex-col gap-4 pt-5 border-t border-hairline-strong hover:border-terracotta transition-colors duration-[var(--dur-base)]"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-4xl text-ink/80 group-hover:text-terracotta transition-colors tabular-nums">
                    {step.step}
                  </span>
                  <span className="meta-label text-muted text-[0.625rem]">PRACTICE</span>
                </div>
                <h3 className="font-serif text-2xl text-ink font-normal leading-snug">
                  {step.title}
                </h3>
                <p className="body-sm text-body leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline: Swiss Horizontal Hairline Ledger */}
        <div className="flex flex-col gap-4 pt-2">
          <div className="flex items-center justify-between border-b border-hairline-strong pb-3">
            <span className="meta-label text-muted tracking-[0.2em]">
              RECORD · TIMELINE
            </span>
            <span className="meta-label text-muted text-[0.6875rem]">
              2022 — PRESENT
            </span>
          </div>

          <div ref={timelineContainerRef} className="divide-y divide-hairline-strong border-b border-hairline-strong">
            {timeline.map((entry, idx) => (
              <div
                key={idx}
                className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 py-6 sm:py-7 items-baseline hover:bg-paper-soft/50 transition-colors px-2 -mx-2"
              >
                <span className="md:col-span-3 meta-label text-terracotta font-semibold tracking-wider">
                  {entry.years}
                </span>
                <h3 className="md:col-span-4 font-serif text-2xl sm:text-3xl text-ink font-normal group-hover:translate-x-1 transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)]">
                  {entry.title}
                </h3>
                <p className="md:col-span-5 body-sm text-body leading-relaxed">
                  {entry.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
