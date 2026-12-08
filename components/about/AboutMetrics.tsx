"use client";

import { useState } from "react";
import { aboutData } from "@/content/about";
import { Reveal } from "@/components/primitives/Reveal";

const METRIC_DELAYS = [0, 0.05, 0.09, 0.12] as const;

export function AboutMetrics() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2400);
  };

  return (
    <section className="relative w-full py-20 sm:py-28 bg-paper-deep/55">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-12 sm:gap-14">
        {/* 4 Soft Rounded Stat Surfaces (Zero Divider Lines) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {aboutData.metrics.map((m, idx) => (
            <Reveal key={m.label} delay={METRIC_DELAYS[idx] ?? 0.12}>
              <div className="rounded-[20px] bg-paper p-6 sm:p-7 shadow-[0_14px_38px_-20px_rgba(26,24,21,0.12)] flex flex-col gap-3 h-full justify-between transition-transform duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] hover:-translate-y-0.5 ease-[var(--ease-move)]">
                <span className="meta-label text-muted">{m.label}</span>
                <div className="font-serif text-5xl sm:text-6xl text-ink font-extrabold leading-none tabular-nums">
                  {m.value}
                </div>
                <p className="body-sm font-light text-body leading-snug">
                  {m.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Soft Collaboration Card (Zero Lines) */}
        <Reveal delay={0.14}>
          <div className="rounded-[24px] bg-paper p-8 sm:p-10 shadow-[0_18px_48px_-24px_rgba(26,24,21,0.12)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-6 flex flex-col gap-3">
              <h3 className="display-xl text-ink leading-[0.94]">
                Open for <em className="font-serif">collaboration.</em>
              </h3>
              <p className="body-sm font-light text-body max-w-[44ch]">
                Full-stack and agentic systems engineering. Based in Pune, working remotely.
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`mailto:${aboutData.emails.primary}`}
                  className="font-serif text-2xl sm:text-3xl text-ink hover:text-terracotta transition-colors break-all"
                >
                  {aboutData.emails.primary}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(aboutData.emails.primary)}
                  className="px-5 py-2.5 rounded-full bg-ink text-on-ink hover:bg-terracotta text-[0.875rem] font-medium transition-[background-color,transform] duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] cursor-pointer shrink-0 min-h-[40px] active:scale-[0.97]"
                >
                  {copiedEmail === aboutData.emails.primary ? "Copied ✓" : "Copy address"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-[0.875rem] font-medium">
                <a
                  href={aboutData.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1 underline underline-offset-4 decoration-hairline-strong hover:decoration-terracotta"
                >
                  GitHub ↗
                </a>
                <a
                  href={aboutData.socials.devto}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1 underline underline-offset-4 decoration-hairline-strong hover:decoration-terracotta"
                >
                  Dev.to ↗
                </a>
                <a
                  href={aboutData.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-terracotta transition-colors py-1 underline underline-offset-4 decoration-hairline-strong hover:decoration-terracotta"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
