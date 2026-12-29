"use client";

import dynamic from "next/dynamic";
import SpecularButton from "@/components/ui/SpecularButton";

const ScrollExpand = dynamic(() => import("@/components/ui/ScrollExpand"), {
  ssr: false,
  // Reserves the track height (1 + scrollDistance + holdDistance screens) so late loading never shifts sections below
  loading: () => <div className="h-[255dvh]" />,
});

export function LandingProjectsSection() {
  const sectionTitle = (
    <div className="pointer-events-auto">
      <SpecularButton
        variant="light"
        href="/projects"
        size="sm"
        blur={12}
        className="px-7 py-3 font-mono text-xs font-bold uppercase tracking-wider min-h-[44px]"
      >
        <span>ALL PROJECTS</span>
        <span className="font-serif text-sm">→</span>
      </SpecularButton>
    </div>
  );

  return (
    <section
      id="work"
      className="relative w-full bg-paper-static overflow-visible scroll-mt-20 sm:scroll-mt-24"
      aria-label="Act 03: Selected Work & Projects"
    >
      <ScrollExpand
        src="https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/08-project-shots/all-projects.webp"
        mobileSrc="https://ik.imagekit.io/9pfz6g8ri/projects-for-mobile-devices.png?tr=w-828,q-80,f-webp"
        alt="All Projects Built by Nishant Unavane"
        title={sectionTitle}
        scrollHint="SCROLL TO EXPAND · CLICK TO ENTER"
        useWindowScroll
        startWidth={58}
        mobileStartWidth={88}
        startHeight={64}
        mobileStartHeight={70}
        startRadius={0}
        endRadius={0}
        mediaZoom={1.15}
        scrollDistance={1.2}
        holdDistance={0.35}
        smoothing={0.04}
        overlayScrim={0}
      >
        <div className="pointer-events-auto">
          <SpecularButton
            variant="light"
            href="/projects"
            size="sm"
            blur={12}
            className="px-7 py-3 font-mono text-xs font-bold uppercase tracking-wider min-h-[44px]"
          >
            <span>ALL PROJECTS</span>
            <span className="font-serif text-sm">→</span>
          </SpecularButton>
        </div>
      </ScrollExpand>
    </section>
  );
}
