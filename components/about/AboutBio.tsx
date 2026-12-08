"use client";

import { aboutData } from "@/content/about";
import { Reveal } from "@/components/primitives/Reveal";

const PRINCIPLE_DELAYS = [0, 0.06, 0.11] as const;

export function AboutBio() {
  return (
    <section className="relative w-full py-20 sm:py-28 bg-paper">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Printmaking Narrative + Pull-Quote */}
        <div className="lg:col-span-6 flex flex-col gap-7">
          <Reveal>
            <h2 className="display-xl text-ink leading-[0.94]">
              Code as <em className="font-serif">printmaking.</em>
            </h2>
          </Reveal>

          <div className="flex flex-col gap-5 body-editorial font-light text-body text-[1rem] leading-relaxed max-w-[54ch]">
            {aboutData.bioParagraphs.map((para, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p>{para}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.14}>
            <blockquote className="rounded-[20px] bg-paper-deep/65 p-7 sm:p-8 flex flex-col gap-3">
              <p className="font-serif italic text-2xl sm:text-3xl text-ink leading-snug">
                &ldquo;A local model answering in twelve milliseconds beats a cloud model that
                drops when the network wavers.&rdquo;
              </p>
              <cite className="meta-label text-muted not-italic">
                Nishant Unavane · 2027
              </cite>
            </blockquote>
          </Reveal>
        </div>

        {/* Right: Three Soft Principle Surfaces (Zero Lines, Zero Sharp Boxes) */}
        <div className="lg:col-span-6 lg:pt-14 flex flex-col gap-4">
          {aboutData.principles.map((p, idx) => (
            <Reveal key={p.index} delay={PRINCIPLE_DELAYS[idx] ?? 0.11}>
              <div className="group rounded-[20px] bg-paper-deep/55 hover:bg-paper-deep/85 p-6 sm:p-7 flex flex-col gap-2 transition-[background-color,transform] duration-[var(--dur-standard)] ease-[var(--ease-move)]">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-xl text-terracotta tabular-nums">
                    {p.index}
                  </span>
                  <h3 className="font-serif font-semibold text-2xl sm:text-3xl text-ink transition-transform duration-[var(--dur-hover-out)] group-hover:duration-[var(--dur-hover-in)] group-hover:translate-x-1">
                    {p.title}
                  </h3>
                </div>
                <p className="body-sm font-light text-body pl-7">
                  {p.statement}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
