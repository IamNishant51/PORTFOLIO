import type { Metadata } from "next";
import Link from "next/link";
import { getAllWorks, projects } from "@/content/projects";
import { experiments } from "@/content/experiments";
import { profile } from "@/content/profile";
import { ProjectsCatalogue } from "@/components/projects/ProjectsCatalogue";

export const metadata: Metadata = {
  title: "Projects & Experiments — Nishant Unavane · Portfolio 2027",
  description: `A collection of ${projects.length} flagship autonomous systems, memory infrastructure, and ${experiments.length} developer tools & visual experiments built by Nishant Unavane.`,
  alternates: {
    canonical: "https://nishantunavane.qzz.io/projects",
  },
  openGraph: {
    title: "Projects & Selected Works — Nishant Unavane",
    description:
      "Flagship coding agents, cognitive memory graphs, VS Code context engines, and experimental motion primitives.",
    images: [
      "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/08-project-shots/all-projects.webp",
    ],
  },
};

export default function ProjectsPage() {
  const allWorks = getAllWorks();
  const flagshipWorks = allWorks.slice(0, projects.length);
  const experimentWorks = allWorks.slice(projects.length);

  return (
    <div className="min-h-screen bg-paper text-ink pt-28 sm:pt-36 pb-20 sm:pb-28">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-10 md:gap-14">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <Link
            href="/"
            className="meta-label text-ink hover:text-terracotta transition-colors inline-flex items-center gap-2 py-2 pr-3 min-h-[44px]"
          >
            <span aria-hidden="true">←</span>
            <span>BACK TO PORTFOLIO</span>
          </Link>
          <span className="meta-label text-muted tabular-nums">
            ARCHIVE · {String(allWorks.length).padStart(2, "0")} WORKS
          </span>
        </div>

        {/* Asymmetric Editorial Masthead */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-4">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <span className="meta-label text-terracotta">INDEX · SELECTED WORK</span>
            <h1 className="display-mega text-ink font-normal leading-[0.92]">
              Systems built,
              <br />
              <em className="font-serif">still maintained.</em>
            </h1>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5 border-t border-hairline-strong pt-5">
            <p className="body-sm text-body leading-relaxed">
              {profile.subPositioning}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 meta-label text-ink-soft pt-1">
              <span>{String(projects.length).padStart(2, "0")} FLAGSHIPS</span>
              <span className="text-hairline-strong" aria-hidden="true">·</span>
              <span>{String(experiments.length).padStart(2, "0")} FIELD NOTES</span>
              <span className="text-hairline-strong" aria-hidden="true">·</span>
              <span className="text-terracotta">10,340+ DOWNLOADS</span>
            </div>
          </div>
        </header>

        {/* Interactive Editorial Catalogue */}
        <ProjectsCatalogue
          flagships={flagshipWorks}
          experiments={experimentWorks}
        />

        {/* Editorial Footer Strip */}
        <footer className="w-full border-t border-hairline pt-8 mt-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 meta-label text-muted">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="text-ink hover:text-terracotta transition-colors flex items-center gap-1 py-2 min-h-[44px]"
              >
                <span aria-hidden="true">←</span>
                <span>HOME / PORTFOLIO</span>
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/about" className="hover:text-terracotta transition-colors py-2 min-h-[44px] flex items-center">
                ABOUT
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/colophon" className="hover:text-terracotta transition-colors py-2 min-h-[44px] flex items-center">
                COLOPHON
              </Link>
            </div>
            <span>{profile.copyright} · PUNE, IN</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
