"use client";

import { useState } from "react";
import { aboutData } from "@/content/about";
import { Reveal } from "@/components/primitives/Reveal";

export function AboutMetrics() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2400);
  };

  return (
    <section className="relative w-full py-20 sm:py-28 bg-paper-deep/80">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-16">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-hairline-strong pb-4 meta-label text-[0.6875rem]">
          <span className="text-terracotta tracking-[0.22em]">
            INDEX · AUDIT & METRICS
          </span>
          <span className="text-muted font-mono">VERIFIED DATA</span>
        </div>

        {/* 4 Quantitative Columns (Hairline Top, Zero Box Clutter) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {aboutData.metrics.map((m, idx) => (
            <Reveal key={m.label} delay={idx * 0.07}>
              <div className="flex flex-col pt-5 border-t border-hairline-strong gap-3 h-full justify-between">
                <span className="meta-label text-muted text-[0.6875rem]">{m.label}</span>
                <div className="font-serif text-5xl sm:text-6xl text-ink font-normal leading-none tabular-nums">
                  {m.value}
                </div>
                <p className="body-sm text-body text-[0.875rem] leading-snug">
                  {m.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Direct Correspondence Spread */}
        <Reveal delay={0.18}>
          <div className="pt-12 border-t border-hairline-strong grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="meta-label text-terracotta tracking-[0.2em]">
                DIRECT CORRESPONDENCE
              </span>
              <h3 className="display-xl text-ink font-normal leading-[0.96]">
                Open for <em className="font-serif">collaboration.</em>
              </h3>
              <p className="body-editorial text-body text-base">
                For agent systems engineering, full-stack architectures, or technical leadership.
                Based in Pune, India, working across global time zones.
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5 border-t border-hairline lg:border-t-0 pt-6 lg:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline-strong pb-4">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="meta-label text-[0.625rem] text-muted">DIRECT EMAIL</span>
                  <a
                    href={`mailto:${aboutData.emails.primary}`}
                    className="font-serif text-2xl sm:text-3xl text-ink hover:text-terracotta transition-colors break-all"
                  >
                    {aboutData.emails.primary}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(aboutData.emails.primary)}
                  className="px-4 py-2 rounded-pill border border-hairline-strong bg-paper-soft hover:border-ink hover:bg-ink hover:text-on-ink meta-label text-[0.6875rem] transition-colors cursor-pointer shrink-0 min-h-[40px]"
                >
                  {copiedEmail === aboutData.emails.primary ? "COPIED ✓" : "COPY ADDRESS"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 meta-label text-xs">
                <a
                  href={aboutData.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1"
                >
                  GITHUB ↗
                </a>
                <span className="text-hairline-strong" aria-hidden="true">·</span>
                <a
                  href={aboutData.socials.devto}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1"
                >
                  DEV.TO ↗
                </a>
                <span className="text-hairline-strong" aria-hidden="true">·</span>
                <a
                  href={aboutData.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1"
                >
                  LINKEDIN ↗
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
