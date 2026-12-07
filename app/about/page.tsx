import type { Metadata } from "next";
import Link from "next/link";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutPlatesGallery } from "@/components/about/AboutPlatesGallery";
import { AboutBio } from "@/components/about/AboutBio";
import { AboutMetrics } from "@/components/about/AboutMetrics";
import { aboutData } from "@/content/about";

export const metadata: Metadata = {
  title: "About Me — Nishant Unavane · Portfolio 2027",
  description:
    "Biography, verified facts, engineering principles, and curated iconographic plates of Nishant Unavane, Full-Stack Developer & Agentic AI Systems Engineer.",
  alternates: {
    canonical: "https://nishantunavane.qzz.io/about",
  },
  openGraph: {
    title: "About Nishant Unavane — Portfolio 2027",
    description:
      "Full-stack developer and AI systems engineer based in Pune, India. 10,340+ community downloads, local-first coding agents, and tactile interfaces.",
    images: ["https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-01-be-humble.webp"],
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-paper-edge selection:text-ink relative">
      <AboutHero />
      <AboutPlatesGallery />
      <AboutBio />
      <AboutMetrics />

      {/* Borderless Footer Strip */}
      <footer className="w-full py-10 bg-paper">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 meta-label text-muted">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-ink hover:text-terracotta transition-colors flex items-center gap-1 py-2 min-h-[44px]"
            >
              <span aria-hidden="true">←</span>
              <span>Portfolio</span>
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/projects" className="hover:text-terracotta transition-colors py-2 min-h-[44px] flex items-center">
              Projects
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/colophon" className="hover:text-terracotta transition-colors py-2 min-h-[44px] flex items-center">
              Colophon
            </Link>
          </div>
          <div>
            <span>© 2027 {aboutData.name} · Pune, IN</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
