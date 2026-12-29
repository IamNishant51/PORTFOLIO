import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";
import { Reveal } from "@/components/primitives/Reveal";

const swatches = [
  ["Paper", "bg-paper"],
  ["Ink", "bg-ink"],
  ["Slate", "bg-terracotta"],
  ["Sky", "bg-sky"],
  ["Sage", "bg-sage"],
  ["Sand", "bg-sand"],
];

const stack = [
  "Next.js 15, App Router",
  "React 19",
  "TypeScript, strict",
  "Tailwind CSS v4",
  "GSAP 3.15, ScrollTrigger and SplitText",
  "Lenis smooth scroll",
  "three.js and OGL for the 3D pieces",
  "next/image with ImageKit",
];

export const metadata: Metadata = {
  title: "Colophon — Nishant Unavane Portfolio 2027",
  description:
    "Typography, palette tokens, architecture, and craftsmanship principles behind the 2027 edition of Nishant Unavane's portfolio.",
  alternates: {
    canonical: "https://nishantunavane.qzz.io/colophon",
  },
};

export default function ColophonPage() {
  return (
    <article className="min-h-screen pt-24 sm:pt-32 pb-16 sm:pb-24 px-5 sm:px-6 md:px-12 bg-paper text-ink">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-12 sm:gap-16">
        {/* Header */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between meta-label">
            <Link
              href="/"
              className="text-ink hover:text-terracotta transition-colors flex items-center gap-1.5 py-2 pr-3 min-h-[44px]"
            >
              <span>←</span>
              <span>Home</span>
            </Link>
            <span>COLOPHON · 2027 EDITION</span>
          </div>
          <div className="w-full h-[1px] bg-hairline" />
        </div>

        <div className="flex flex-col gap-4">
          <Reveal as="h1" mode="lines" className="display-mega text-ink">
            How this site was <em>made.</em>
          </Reveal>
          <p className="body-editorial">
            A light-theme, neo-classical editorial portfolio engineered as a continuous
            walk across an estate.
          </p>
        </div>

        {/* Type specimens */}
        <section aria-label="Typography" className="border-t border-hairline divide-y divide-hairline">
          <div className="py-10 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-end">
            <h2 className="md:col-span-8 display-mega text-ink">
              Barlow <em className="block sm:inline">Condensed</em>
            </h2>
            <p className="md:col-span-4 body-sm">
              Every headline and numeral. Heavy upright for the statement, light italic for the
              turn of phrase.
            </p>
          </div>
          <div className="py-10 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-end">
            <h2 className="md:col-span-8 font-sans font-medium text-5xl sm:text-7xl tracking-[-0.04em] text-ink">
              Geist
            </h2>
            <p className="md:col-span-4 body-sm">Running text, navigation, buttons and labels.</p>
          </div>
          <div className="py-10 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-end">
            <h2 className="md:col-span-8 font-mono text-4xl sm:text-6xl tracking-[-0.04em] text-ink">
              Geist Mono
            </h2>
            <p className="md:col-span-4 body-sm">Code and plate numbers only.</p>
          </div>
        </section>

        {/* Palette */}
        <section className="border-t border-hairline pt-10 flex flex-col gap-6">
          <h2 className="display-md text-ink">Colour</h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {swatches.map(([name, swatch]) => (
              <li key={name} className="flex flex-col gap-2 body-sm">
                <span className={`h-24 border border-hairline ${swatch}`} aria-hidden="true" />
                {name}
              </li>
            ))}
          </ul>
          <p className="body-sm max-w-[62ch]">
            Paper and ink carry the interface. The rest of the colour comes from the artwork, and
            on the About page the whole site takes on the colour of the plate you are looking at.
          </p>
        </section>

        {/* Stack */}
        <section className="border-t border-hairline pt-10 flex flex-col gap-6">
          <h2 className="display-md text-ink">Stack</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {stack.map((tech) => (
              <li key={tech} className="py-3 border-b border-hairline body-sm text-ink">
                {tech}
              </li>
            ))}
          </ul>
        </section>

        {/* Craft Rules */}
        <div className="border-t border-hairline pt-10 flex flex-col gap-4">
          <h2 className="display-md text-ink">Performance and accessibility</h2>
          <p className="body-editorial">
            Gated on <code className="font-mono text-xs">prefers-reduced-motion</code> at
            init. Every image uses explicit dimensions and modern WebP compression. The
            entire page remains legible and functional with JavaScript disabled and images
            blocked.
          </p>
          <p className="meta-label text-muted text-xs pt-4">{profile.copyright}</p>
        </div>
      </div>
    </article>
  );
}
