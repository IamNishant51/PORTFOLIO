"use client";

import { aboutData } from "@/content/about";
import { Reveal } from "@/components/primitives/Reveal";

export function AboutBio() {
  return (
    <section className="relative w-full py-20 sm:py-28 border-b border-hairline bg-paper">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-16">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-hairline pb-4 meta-label text-[0.6875rem]">
          <span className="text-terracotta tracking-[0.22em]">
            TRAJECTORY · PHILOSOPHY
          </span>
          <span className="text-muted font-mono">2022 — 2027</span>
        </div>

        {/* Narrative & Engineering Tenets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Printmaking Narrative */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <Reveal>
              <h2 className="display-xl text-ink font-normal leading-[0.96]">
                Code as <em className="font-serif">printmaking.</em>
              </h2>
            </Reveal>

            <div className="flex flex-col gap-6 body-editorial text-body text-lg leading-relaxed max-w-[62ch]">
              {aboutData.bioParagraphs.map((para, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <p>{para}</p>
                </Reveal>
              ))}
            </div>

            {/* Clean Typographic Pull-Quote (hairline framed, zero thick border stripe) */}
            <Reveal delay={0.2}>
              <blockquote className="py-7 my-2 border-y border-hairline-strong flex flex-col gap-3">
                <p className="font-serif italic text-2xl sm:text-3xl text-ink leading-snug">
                  &ldquo;A local model on your own machine that answers in twelve milliseconds with
                  zero egress beats a massive cloud model that lags, telemetry-tracks, and breaks when
                  the Wi-Fi wavers.&rdquo;
                </p>
                <cite className="meta-label text-[0.6875rem] text-muted not-italic">
                  — NISHANT UNAVANE · NOTES ON AGENTIC ARCHITECTURES
                </cite>
              </blockquote>
            </Reveal>
          </div>

          {/* Right: Core Engineering Tenets — Clean Hairline Register */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-28">
            <span className="meta-label text-[0.6875rem] text-muted tracking-[0.2em]">
              CORE ENGINEERING TENETS
            </span>

            <div className="divide-y divide-hairline-strong border-y border-hairline-strong">
              {aboutData.principles.map((p, idx) => (
                <Reveal key={p.index} delay={idx * 0.08}>
                  <div className="py-6 flex flex-col gap-2.5 group">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-2xl text-terracotta tabular-nums">
                        {p.index}
                      </span>
                      <span className="meta-label text-muted text-[0.625rem]">PRINCIPLE</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-ink group-hover:translate-x-1 transition-transform duration-[var(--dur-base)] ease-[var(--ease-snappy)]">
                      {p.title}
                    </h3>
                    <p className="body-sm text-body leading-relaxed">
                      {p.statement}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
