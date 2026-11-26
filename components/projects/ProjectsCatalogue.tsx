"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { Project } from "@/content/projects";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { Magnet } from "@/components/ui/Magnet";
import { gsap } from "@/lib/gsap";

type FilterKey = "all" | "flagship" | "ai" | "vscode" | "systems";
type ViewMode = "spread" | "index";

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
  const [view, setView] = useState<ViewMode>("spread");
  const rootRef = useRef<HTMLDivElement>(null);
  const spreadBannerRef = useRef<HTMLDivElement>(null);
  const spreadImgRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (view !== "spread") return;

    const ctx = gsap.context(() => {
      if (spreadBannerRef.current && spreadImgRef.current) {
        gsap.fromTo(
          spreadBannerRef.current,
          { clipPath: "inset(8% 5% 8% 5% round 12px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 2px)",
            ease: "none",
            scrollTrigger: {
              trigger: spreadBannerRef.current,
              start: "top 88%",
              end: "center center",
              scrub: 0.9,
            },
          }
        );

        gsap.fromTo(
          spreadImgRef.current,
          { scale: 1.09 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: spreadBannerRef.current,
              start: "top 88%",
              end: "bottom 30%",
              scrub: 0.9,
            },
          }
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [view, filter]);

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

  const visibleFlagships = visible.filter((x) => x.isFlagship).map((x) => x.item);
  const visibleExperiments = visible.filter((x) => !x.isFlagship).map((x) => x.item);

  const filterTabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "ALL", count: counts.all },
    { key: "flagship", label: "FLAGSHIP", count: counts.flagship },
    { key: "ai", label: "AI & AGENTS", count: counts.ai },
    { key: "vscode", label: "VS CODE", count: counts.vscode },
    { key: "systems", label: "3D & SYSTEMS", count: counts.systems },
  ];

  return (
    <div ref={rootRef} className="flex flex-col gap-12 md:gap-16">
      {/* Sticky Control Rail */}
      <div className="sticky top-[72px] z-30 -mx-6 px-6 md:-mx-12 md:px-12 py-3.5 bg-paper/88 backdrop-blur-md border-y border-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                {active && <span className="inline-block w-1.5 h-1.5 rounded-full bg-terracotta mr-2 align-middle" aria-hidden="true" />}
                {tab.label} ({String(tab.count).padStart(2, "0")})
              </button>
            );
          })}
        </div>

        {/* Layout Mode Toggle */}
        <div
          role="group"
          aria-label="Layout view mode"
          className="inline-flex items-center self-start lg:self-auto rounded-pill border border-hairline-strong overflow-hidden bg-paper-soft shrink-0"
        >
          <button
            type="button"
            onClick={() => runViewTransition(() => setView("spread"))}
            aria-pressed={view === "spread"}
            className={`px-4 py-2 text-xs font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer min-h-[40px] ${
              view === "spread"
                ? "bg-ink text-on-ink font-semibold"
                : "text-muted hover:text-ink"
            }`}
          >
            SPREAD
          </button>
          <button
            type="button"
            onClick={() => runViewTransition(() => setView("index"))}
            aria-pressed={view === "index"}
            className={`px-4 py-2 text-xs font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer min-h-[40px] border-l border-hairline-strong ${
              view === "index"
                ? "bg-ink text-on-ink font-semibold"
                : "text-muted hover:text-ink"
            }`}
          >
            INDEX
          </button>
        </div>
      </div>

      {view === "index" ? (
        /* Swiss Tabular Ledger Index */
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
        <div className="flex flex-col gap-20 md:gap-28">
          {/* Part I: Flagship Asymmetric Editorial Spreads */}
          {visibleFlagships.length > 0 && (
            <section className="flex flex-col gap-6">
              <div className="flex items-baseline justify-between border-b border-hairline pb-4">
                <h2 className="display-lg text-ink font-normal">
                  Flagship <em className="font-serif">systems.</em>
                </h2>
                <span className="meta-label text-muted tabular-nums">
                  {String(visibleFlagships.length).padStart(2, "0")} SYSTEMS
                </span>
              </div>

              <div className="divide-y divide-hairline">
                {visibleFlagships.map((project, idx) => {
                  const flipCols = idx % 2 === 1;
                  return (
                    <article
                      key={project.id}
                      id={project.slug}
                      className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center py-12 sm:py-16 lg:py-20"
                    >
                      {/* Plate Visual */}
                      <div
                        className={`lg:col-span-6 ${flipCols ? "lg:order-2" : "lg:order-1"}`}
                      >
                        <Link
                          href={`/work/${project.slug}`}
                          className="block relative w-full aspect-[4/5] sm:aspect-[4/4.2] p-3 sm:p-5 bg-paper-edge/85 border border-hairline-strong rounded-xs overflow-hidden shadow-[0_12px_40px_rgba(27,25,22,0.06)]"
                        >
                          <div className="relative w-full h-full overflow-hidden">
                            {project.image && (
                              <SkeletonImage
                                src={project.image}
                                alt={`${project.title} — ${project.subtitle}`}
                                fill
                                sizes="(max-width: 1024px) 100vw, 640px"
                                className="object-contain transition-transform duration-[var(--dur-slow)] ease-[var(--ease-smooth)] group-hover:scale-[1.03]"
                              />
                            )}
                          </div>
                        </Link>
                      </div>

                      {/* Dossier Copy */}
                      <div
                        className={`lg:col-span-6 flex flex-col justify-between gap-7 ${
                          flipCols ? "lg:order-1" : "lg:order-2"
                        }`}
                      >
                        <div className="flex flex-col gap-5">
                          <div className="flex items-center justify-between border-b border-hairline pb-3.5">
                            <span className="font-serif text-3xl text-terracotta tabular-nums">
                              {project.index}
                            </span>
                            <span className="meta-label text-muted">
                              {project.category}
                            </span>
                          </div>

                          <div className="flex flex-col gap-2">
                            <h3
                              className="display-xl text-ink font-normal leading-[0.98]"
                              style={{
                                viewTransitionName: `project-title-${project.slug.replace(/[^a-zA-Z0-9_-]/g, "-")}`,
                              }}
                            >
                              {project.title}
                            </h3>
                            <p className="font-serif italic text-xl sm:text-2xl text-ink-soft">
                              {project.subtitle}
                            </p>
                          </div>

                          <p className="body-editorial text-body text-base sm:text-lg leading-relaxed max-w-[60ch]">
                            {project.description}
                          </p>

                          {/* Proof Ledger */}
                          <div className="border-t border-hairline divide-y divide-hairline">
                            {project.proof.map((p, pIdx) => (
                              <div
                                key={pIdx}
                                className="py-2.5 flex items-baseline gap-4 font-mono text-xs sm:text-sm text-ink-soft"
                              >
                                <span className="text-terracotta tabular-nums">
                                  0{pIdx + 1}
                                </span>
                                <span>{p}</span>
                              </div>
                            ))}
                          </div>

                          {/* Stack */}
                          <div className="flex flex-wrap gap-2 pt-1">
                            {project.stack.map((tech) => (
                              <span
                                key={tech}
                                className="px-2.5 py-1 text-xs font-mono border border-hairline bg-paper-soft text-ink-soft rounded-xs"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-hairline">
                          <Magnet padding={36} magnetStrength={5}>
                            <Link
                              href={`/work/${project.slug}`}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-pill bg-ink text-on-ink hover:bg-terracotta text-xs font-mono font-semibold tracking-wider uppercase transition-colors min-h-[44px]"
                            >
                              <span>READ CASE STUDY</span>
                              <span aria-hidden="true">→</span>
                            </Link>
                          </Magnet>

                          {project.links.live && (
                            <a
                              href={project.links.live}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-pill border border-hairline-strong hover:border-ink bg-paper-soft text-ink text-xs font-mono font-medium uppercase tracking-wider transition-colors min-h-[44px]"
                            >
                              <span>LIVE SYSTEM</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}

                          {project.links.marketplace && (
                            <a
                              href={project.links.marketplace}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-pill border border-hairline-strong hover:border-ink bg-paper-soft text-ink text-xs font-mono font-medium uppercase tracking-wider transition-colors min-h-[44px]"
                            >
                              <span>MARKETPLACE</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}

                          {project.links.repo && (
                            <a
                              href={project.links.repo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-3 text-muted hover:text-terracotta text-xs font-mono uppercase tracking-wider transition-colors min-h-[44px]"
                            >
                              <span>SOURCE</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Scrubbed Editorial Expand Interlude */}
          {filter === "all" && (
            <div
              ref={spreadBannerRef}
              className="relative w-full aspect-[2000/1126] overflow-hidden border border-hairline-strong bg-paper-edge"
            >
              <div ref={spreadImgRef} className="relative w-full h-full will-change-transform">
                <SkeletonImage
                  src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/08-project-shots/all-projects.webp"
                  alt="Projects Built by Nishant Unavane"
                  fill
                  sizes="(max-width: 768px) 100vw, 1344px"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          {/* Part II: Field Notes & Experiments — Frameless Editorial Grid */}
          {visibleExperiments.length > 0 && (
            <section className="flex flex-col gap-10 md:gap-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
                <div className="flex flex-col gap-2">
                  <h2 className="display-lg text-ink font-normal">
                    Smaller <em className="font-serif">boats.</em>
                  </h2>
                  <p className="body-editorial text-body text-base sm:text-lg max-w-[62ch]">
                    Side projects, tools and experiments that didn&apos;t need to become companies.
                  </p>
                </div>
                <span className="meta-label text-muted tabular-nums shrink-0">
                  {String(visibleExperiments.length).padStart(2, "0")} WORKS
                </span>
              </div>

              <div className="group/exp grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {visibleExperiments.map((exp) => (
                  <article
                    key={exp.slug}
                    className="group flex flex-col justify-between pt-5 border-t border-hairline hover:border-ink transition-[opacity,border-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] md:group-hover/exp:[&:not(:hover)]:opacity-65"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-baseline justify-between">
                        <span className="font-serif text-2xl text-terracotta tabular-nums">
                          {exp.index}
                        </span>
                        <span className="meta-label text-muted text-[0.625rem]">
                          {exp.category}
                        </span>
                      </div>

                      {exp.image && (
                        <Link
                          href={`/work/${exp.slug}`}
                          className="block relative w-full aspect-[4/5] p-3 bg-paper-edge/65 border border-hairline rounded-xs overflow-hidden"
                        >
                          <div className="relative w-full h-full overflow-hidden">
                            <SkeletonImage
                              src={exp.image}
                              alt={exp.title}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                              className="object-contain transition-transform duration-[var(--dur-slow)] ease-[var(--ease-smooth)] group-hover:scale-[1.03]"
                            />
                          </div>
                        </Link>
                      )}

                      <h3 className="font-serif text-2xl sm:text-3xl font-normal text-ink leading-tight group-hover:text-terracotta transition-colors">
                        {exp.title}
                      </h3>

                      <p className="body-sm text-body leading-relaxed">
                        {exp.description}
                      </p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-hairline/70 flex items-center justify-between gap-3">
                      <Link
                        href={`/work/${exp.slug}`}
                        className="inline-flex items-center gap-1.5 meta-label text-ink hover:text-terracotta font-semibold transition-colors py-2 min-h-[40px]"
                      >
                        <span>CASE STUDY</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                      {(exp.links.live || exp.links.marketplace || exp.links.repo) && (
                        <a
                          href={exp.links.live || exp.links.marketplace || exp.links.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 meta-label text-muted hover:text-ink transition-colors py-2 min-h-[40px]"
                        >
                          <span>EXPLORE</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
