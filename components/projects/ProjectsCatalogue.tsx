"use client";

import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { Project } from "@/content/projects";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { ProjectsCylinder } from "@/components/projects/ProjectsCylinder";

type FilterKey = "all" | "flagship" | "ai" | "vscode" | "systems";
type ViewMode = "cylinder" | "index";

interface ProjectsCatalogueProps {
  flagships: Project[];
  experiments: Project[];
}

function classifyWork(item: Project, isFlagship: boolean): Exclude<FilterKey, "all" | "flagship"> {
  const hay = `${item.title} ${item.category} ${item.stack.join(" ")}`.toLowerCase();
  if (hay.includes("vs code") || hay.includes("vscode") || item.slug === "carto" || item.slug === "ollama-agent") {
    return "vscode";
  }
  if (
    hay.includes("agent") ||
    hay.includes("mcp") ||
    hay.includes("memory") ||
    hay.includes("lexis") ||
    hay.includes("klyr") ||
    hay.includes("excel-plugin") ||
    isFlagship
  ) {
    return "ai";
  }
  return "systems";
}

export function ProjectsCatalogue({ flagships, experiments }: ProjectsCatalogueProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [view, setView] = useState<ViewMode>("cylinder");

  const runViewTransition = (update: () => void) => {
    if (
      typeof document === "undefined" ||
      !("startViewTransition" in document) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update();
      return;
    }
    (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
      () => flushSync(update)
    );
  };

  const allItems = useMemo(() => {
    const f = flagships.map((item) => ({
      item,
      isFlagship: true,
      domain: classifyWork(item, true),
    }));
    const e = experiments.map((item) => ({
      item,
      isFlagship: false,
      domain: classifyWork(item, false),
    }));
    return [...f, ...e];
  }, [flagships, experiments]);

  const counts = useMemo(
    () => ({
      all: allItems.length,
      flagship: flagships.length,
      ai: allItems.filter((x) => x.domain === "ai").length,
      vscode: allItems.filter((x) => x.domain === "vscode").length,
      systems: allItems.filter((x) => x.domain === "systems").length,
    }),
    [allItems, flagships.length]
  );

  const visible = useMemo(() => {
    if (filter === "all") return allItems;
    if (filter === "flagship") return allItems.filter((x) => x.isFlagship);
    return allItems.filter((x) => x.domain === filter);
  }, [allItems, filter]);

  const filterTabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "ALL", count: counts.all },
    { key: "flagship", label: "FLAGSHIP", count: counts.flagship },
    { key: "ai", label: "AI & AGENTS", count: counts.ai },
    { key: "vscode", label: "VS CODE", count: counts.vscode },
    { key: "systems", label: "3D & SYSTEMS", count: counts.systems },
  ];

  return (
    <div className="flex flex-col gap-4 sm:gap-8 md:gap-10">
      {/* Filter & Layout Control Rail */}
      <div className="py-2.5 sm:py-3.5 border-y border-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div
          role="tablist"
          aria-label="Filter projects by discipline"
          className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => runViewTransition(() => setFilter(tab.key))}
                className={`px-4 py-2 rounded-pill text-xs font-mono tracking-[0.12em] uppercase transition-[background-color,color,border-color] duration-[var(--dur-fast)] ease-[var(--ease-snappy)] cursor-pointer shrink-0 min-h-[40px] border ${
                  active
                    ? "bg-ink text-on-ink border-ink font-semibold"
                    : "bg-paper-soft/75 text-body border-hairline hover:border-ink hover:text-ink"
                }`}
              >
                {active && (
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full bg-terracotta mr-2 align-middle"
                    aria-hidden="true"
                  />
                )}
                {tab.label} ({String(tab.count).padStart(2, "0")})
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Layout view mode"
          className="inline-flex items-center self-start lg:self-auto rounded-pill border border-hairline-strong overflow-hidden bg-paper-soft shrink-0"
        >
          <button
            type="button"
            onClick={() => runViewTransition(() => setView("cylinder"))}
            aria-pressed={view === "cylinder"}
            className={`px-4 py-2 text-xs font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer min-h-[40px] ${
              view === "cylinder" ? "bg-ink text-on-ink font-semibold" : "text-muted hover:text-ink"
            }`}
          >
            CYLINDER
          </button>
          <button
            type="button"
            onClick={() => runViewTransition(() => setView("index"))}
            aria-pressed={view === "index"}
            className={`px-4 py-2 text-xs font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer min-h-[40px] border-l border-hairline-strong ${
              view === "index" ? "bg-ink text-on-ink font-semibold" : "text-muted hover:text-ink"
            }`}
          >
            INDEX
          </button>
        </div>
      </div>

      {view === "index" ? (
        <section aria-label="Projects Swiss Index" className="flex flex-col">
          <div className="hidden md:grid grid-cols-12 gap-6 pb-3 border-b border-ink/25 meta-label text-muted">
            <span className="col-span-1">NO.</span>
            <span className="col-span-1">PLATE</span>
            <span className="col-span-3">SYSTEM</span>
            <span className="col-span-2">DISCIPLINE</span>
            <span className="col-span-3">SUMMARY</span>
            <span className="col-span-2 text-right">DOSSIER</span>
          </div>
          <div className="divide-y divide-hairline border-b border-hairline">
            {visible.map(({ item }) => (
              <article
                key={item.slug}
                className="group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 py-5 md:py-6 items-start md:items-center hover:bg-paper-soft/80 transition-colors px-3 -mx-3"
              >
                <span className="hidden md:block md:col-span-1 font-serif text-2xl text-muted group-hover:text-terracotta transition-colors tabular-nums">
                  {item.index}
                </span>

                <div className="md:col-span-1 flex items-center gap-4">
                  <span className="md:hidden font-serif text-xl text-muted tabular-nums w-7 shrink-0">
                    {item.index}
                  </span>
                  {item.image && (
                    <Link
                      href={`/work/${item.slug}`}
                      className="relative block w-20 md:w-full max-w-[84px] aspect-[3/4] overflow-hidden bg-paper-edge/60 border border-hairline shrink-0"
                    >
                      <SkeletonImage
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 80px, 96px"
                        className="object-contain transition-transform duration-[var(--dur-slow)] ease-[var(--ease-smooth)] group-hover:scale-105"
                      />
                    </Link>
                  )}
                  <div className="md:hidden flex flex-col gap-1 min-w-0">
                    <Link
                      href={`/work/${item.slug}`}
                      className="font-serif text-2xl text-ink hover:text-terracotta leading-tight"
                    >
                      {item.title}
                    </Link>
                    <span className="meta-label text-muted">{item.category}</span>
                  </div>
                </div>

                <div className="hidden md:flex md:col-span-3 flex-col gap-1">
                  <Link
                    href={`/work/${item.slug}`}
                    className="font-serif text-2xl lg:text-3xl text-ink group-hover:text-terracotta transition-colors leading-tight"
                    style={{
                      viewTransitionName: `project-title-${item.slug.replace(/[^a-zA-Z0-9_-]/g, "-")}`,
                    }}
                  >
                    {item.title}
                  </Link>
                </div>

                <span className="hidden md:block md:col-span-2 font-mono text-xs text-muted uppercase tracking-wider">
                  {item.category}
                </span>

                <p className="md:col-span-3 body-sm text-body leading-relaxed">
                  {item.description}
                </p>

                <div className="md:col-span-2 flex items-center md:justify-end gap-4 pt-1 md:pt-0">
                  <Link
                    href={`/work/${item.slug}`}
                    className="meta-label text-ink font-semibold hover:text-terracotta transition-colors py-2 min-h-[40px] inline-flex items-center gap-1"
                  >
                    <span>CASE STUDY</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  {(item.links.live || item.links.repo || item.links.marketplace) && (
                    <a
                      href={item.links.live || item.links.marketplace || item.links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="meta-label text-muted hover:text-ink py-2 min-h-[40px] inline-flex items-center"
                      aria-label={`Open ${item.title} external link`}
                    >
                      ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <ProjectsCylinder projects={visible.map((v) => v.item)} />
      )}
    </div>
  );
}
