"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { FlexCarouselRef } from "@/components/ui/FlexCarousel";
import { Reveal } from "@/components/primitives/Reveal";
import { SkeletonImage } from "@/components/primitives/SkeletonImage";
import { plateThemePalettes } from "@/content/about";
import { SpotifyPlatePlayer, PlateTrackItem } from "./SpotifyPlatePlayer";

const FlexCarousel = dynamic(() => import("@/components/ui/FlexCarousel"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-transparent">
      <span className="meta-label text-muted">Loading plates</span>
    </div>
  ),
});

const carouselItems: PlateTrackItem[] = [
  {
    src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-01-be-humble.webp",
    coverSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/covers/cover-01-ghalib-hona-hai.webp",
    alt: "Plate I — Be Humble: Ochre paper fold poster with star-visor profile",
    title: "Be Humble",
    subtitle: "Ghalib Hona Hai · 2027",
    songTitle: "Ghalib Hona Hai",
    artist: "Sanjay Leela Bhansali, Armaan Malik",
    album: "Sukoon",
    audioSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/audio/song-01-ghalib-hona-hai.mp3",
  },
  {
    src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-02-alternate.webp",
    coverSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/covers/cover-02-highway-to-hell.webp",
    alt: "Plate II — Alternate: Flared neoclassical serif display in deep crimson",
    title: "Alternate",
    subtitle: "Highway to Hell · 2027",
    songTitle: "Highway to Hell",
    artist: "AC/DC",
    album: "Highway to Hell",
    audioSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/audio/song-03-highway-to-hell.mp3",
  },
  {
    src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-03-the-developer.webp",
    coverSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/covers/cover-03-finding-her.webp",
    alt: "Plate III — The Developer: Lilac field with botanical lily crown and visor bar",
    title: "The Developer",
    subtitle: "Finding Her · 2027",
    songTitle: "Finding Her",
    artist: "Kaushagar Thakur",
    album: "YouTube Original",
    audioSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/audio/song-02-finding-her.mp3",
  },
  {
    src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-05-visual-study.webp",
    coverSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/covers/cover-04-madira.webp",
    alt: "Plate IV — Visual Study 2025: Modular letterform mask with technical barcode register",
    title: "Visual Study",
    subtitle: "Madira · 2027",
    songTitle: "Madira",
    artist: "Seedhe Maut, Sez on the Beat",
    album: "Nayaab",
    audioSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/audio/song-06-madira.mp3",
  },
  {
    src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-06-monochrome-glare.webp",
    coverSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/covers/cover-05-tandavam.webp",
    alt: "Plate V — Optical Monolith: Silver-gelatin portrait with horizontal luminous ocular bar",
    title: "Optical Monolith",
    subtitle: "Tandavam · 2027",
    songTitle: "Tandavam",
    artist: "Rishabh Rikhiram Sharma",
    album: "Sitar Reverie",
    audioSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/audio/song-05-tandavam.mp3",
  },
  {
    src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-07-new-arrivals.webp",
    coverSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/covers/cover-06-unakkul-naane.webp",
    alt: "Plate VI — New Arrivals: Sage & forest botanical contours with outline typography",
    title: "New Arrivals",
    subtitle: "Unakkul Naane · 2027",
    songTitle: "Unakkul Naane",
    artist: "Pradeep Kumar, Bombay Jayashri",
    album: "Pachaikili Muthucharam",
    audioSrc: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/audio/song-04-unakkul-naane.mp3",
  },
];

export function LandingAboutSection() {
  const carouselRef = useRef<FlexCarouselRef>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [hasFlipped, setHasFlipped] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setPrefersReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Sync background color & ink tokens with active artwork while audio plays
  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    const body = document.body;

    if (isPlaying) {
      const theme = plateThemePalettes[activeIdx] || plateThemePalettes[0];
      root.style.setProperty("--color-paper", theme.bg);
      root.style.setProperty("--color-paper-soft", theme.soft);
      root.style.setProperty("--color-paper-edge", theme.edge);
      body.style.setProperty("--color-paper", theme.bg);
      body.style.setProperty("--color-paper-soft", theme.soft);
      body.style.setProperty("--color-paper-edge", theme.edge);
      body.style.backgroundColor = theme.bg;
      root.style.backgroundColor = theme.bg;

      if (theme.isDark) {
        root.style.setProperty("--color-ink", "var(--color-on-ink)");
        root.style.setProperty("--color-ink-soft", "var(--color-on-dark)");
        root.style.setProperty("--color-body", "var(--color-on-dark)");
        root.style.setProperty("--color-muted", "var(--color-sand)");
      } else {
        root.style.removeProperty("--color-ink");
        root.style.removeProperty("--color-ink-soft");
        root.style.removeProperty("--color-body");
        root.style.removeProperty("--color-muted");
      }
    } else {
      root.style.removeProperty("--color-paper");
      root.style.removeProperty("--color-paper-soft");
      root.style.removeProperty("--color-paper-edge");
      body.style.removeProperty("--color-paper");
      body.style.removeProperty("--color-paper-soft");
      body.style.removeProperty("--color-paper-edge");
      body.style.backgroundColor = "";
      root.style.backgroundColor = "";
      root.style.removeProperty("--color-ink");
      root.style.removeProperty("--color-ink-soft");
      root.style.removeProperty("--color-body");
      root.style.removeProperty("--color-muted");
    }

    return () => {
      root.style.removeProperty("--color-paper");
      root.style.removeProperty("--color-paper-soft");
      root.style.removeProperty("--color-paper-edge");
      body.style.removeProperty("--color-paper");
      body.style.removeProperty("--color-paper-soft");
      body.style.removeProperty("--color-paper-edge");
      body.style.backgroundColor = "";
      root.style.backgroundColor = "";
      root.style.removeProperty("--color-ink");
      root.style.removeProperty("--color-ink-soft");
      root.style.removeProperty("--color-body");
      root.style.removeProperty("--color-muted");
    };
  }, [isPlaying, activeIdx]);

  const currentTrack = carouselItems[activeIdx] || carouselItems[0];
  const activeTheme = plateThemePalettes[activeIdx] || plateThemePalettes[0];

  const handleCarouselChange = (index: number) => {
    setActiveIdx(index);
    setIsFlipped(false);
    setHasFlipped(false);
    if (isFocusOpen) {
      carouselRef.current?.openFocus(index);
    }
  };

  const handleCarouselSelect = (index: number) => {
    if (index === activeIdx && isFocusOpen) {
      handleToggleFlip();
      return;
    }
    setActiveIdx(index);
    setIsFlipped(false);
    setHasFlipped(false);
    carouselRef.current?.openFocus(index);
  };

  const handleFocusChange = (open: boolean) => {
    setIsFocusOpen(open);
    if (!open) {
      setIsFlipped(false);
      setHasFlipped(false);
    }
  };

  const handleTrackChange = (newIdx: number) => {
    setActiveIdx(newIdx);
    setIsFlipped(false);
    setHasFlipped(false);
    carouselRef.current?.goTo(newIdx);
    if (isFocusOpen) {
      carouselRef.current?.openFocus(newIdx);
    }
  };

  const handlePlayStateChange = (playing: boolean) => {
    setIsPlaying(playing);
    if (playing) {
      setIsFocusOpen(true);
      carouselRef.current?.openFocus(activeIdx);
    } else {
      carouselRef.current?.closeFocus();
      setIsFocusOpen(false);
      setIsFlipped(false);
      setHasFlipped(false);
    }
  };

  const handleToggleFocus = () => {
    if (isFocusOpen) {
      carouselRef.current?.closeFocus();
      setIsFocusOpen(false);
      setIsFlipped(false);
      setHasFlipped(false);
    } else {
      setIsFocusOpen(true);
      carouselRef.current?.openFocus(activeIdx);
    }
  };

  const handleToggleFlip = () => {
    if (!isFocusOpen) {
      carouselRef.current?.openFocus(activeIdx);
      setIsFocusOpen(true);
      setTimeout(() => {
        setHasFlipped(true);
        setIsFlipped(true);
      }, prefersReducedMotion ? 0 : 320);
      return;
    }
    setHasFlipped(true);
    setIsFlipped((prev) => !prev);
  };

  return (
    <section
      id="about"
      className="relative w-full py-24 sm:py-32 bg-paper scroll-mt-24 overflow-hidden transition-colors duration-700 ease-out"
      style={{
        backgroundColor: isPlaying ? activeTheme.bg : undefined,
      }}
      aria-label="About Nishant Unavane — Plates and Soundtrack"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-10 sm:gap-12">
        {/* Header: Editorial Title & One Concise Subline */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-[54ch] flex flex-col gap-3">
            <Reveal>
              <h2 className="display-xl text-ink font-normal leading-[0.94]">
                The apparatus of a{" "}
                <em className="font-serif text-ink">builder.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.07}>
              <p className="body-sm text-body">
                Six visual plates paired with the tracks that built them.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-on-ink font-medium text-[0.875rem] hover:bg-terracotta transition-[transform,background-color] duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] ease-[var(--ease-move)] active:scale-[0.97] whitespace-nowrap self-start md:self-end group focus-visible:outline-ink focus-visible:outline-2"
              aria-label="Open full about page"
            >
              <span>About &amp; process</span>
              <span
                className="transition-transform duration-[var(--dur-hover-out)] group-hover:translate-x-1"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          </Reveal>
        </div>

        {/* WebGL Exhibition + 3D Album Flip Card + Floating Audio Dock */}
        <div className="flex flex-col gap-7">
          <div className="relative w-full h-[460px] sm:h-[540px] md:h-[600px] bg-transparent overflow-hidden">
            <FlexCarousel
              ref={carouselRef}
              items={carouselItems}
              preset="liquid"
              intro="rise"
              cardHeight={0.48}
              autoSpeed={24}
              gap={18}
              radius={18}
              squeeze={0.16}
              focusOnClick
              captions
              captureWheel={false}
              hideFocusedCard={isFocusOpen && hasFlipped}
              onChange={handleCarouselChange}
              onSelect={handleCarouselSelect}
              onFocusChange={handleFocusChange}
            />

            {/* 3D Spinning Flip Card Overlay */}
            {isFocusOpen && (
              <div
                className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                aria-hidden={!hasFlipped}
              >
                <div
                  style={{
                    perspective: "1400px",
                    WebkitPerspective: "1400px",
                  }}
                  className="relative h-[57.2%] sm:h-[62.4%] aspect-[3/4] select-none"
                >
                  <div
                    onClick={handleToggleFlip}
                    role="button"
                    tabIndex={hasFlipped ? 0 : -1}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleToggleFlip();
                      }
                    }}
                    aria-label={isFlipped ? "Flip back to artwork plate" : "Flip to album cover"}
                    style={{
                      transformStyle: "preserve-3d",
                      WebkitTransformStyle: "preserve-3d",
                      transform: prefersReducedMotion
                        ? "none"
                        : isFlipped
                        ? "rotateY(180deg)"
                        : "rotateY(0deg)",
                      transition: prefersReducedMotion
                        ? "opacity 180ms ease-out"
                        : "transform 560ms var(--ease-move), opacity var(--dur-fast) ease-out",
                    }}
                    className={`relative w-full h-full cursor-pointer rounded-[20px] active:scale-[0.985] ${
                      isFlipped
                        ? "shadow-[0_28px_70px_-18px_rgba(26,24,21,0.3)]"
                        : "shadow-[0_20px_50px_-16px_rgba(26,24,21,0.2)]"
                    } ${
                      hasFlipped ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
                    }`}
                  >
                    {/* Front Face: Artwork Plate */}
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(0deg) translateZ(1px)",
                        opacity: prefersReducedMotion && isFlipped ? 0 : 1,
                      }}
                      className="absolute inset-0 w-full h-full rounded-[20px] overflow-hidden"
                    >
                      <SkeletonImage
                        src={currentTrack.src}
                        alt={currentTrack.alt}
                        fill
                        sizes="(max-width: 768px) 85vw, 500px"
                        className="object-cover"
                        priority
                      />
                      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-paper/95 text-[0.6875rem] font-mono uppercase tracking-[0.14em] text-ink shadow-sm whitespace-nowrap flex items-center gap-1.5">
                        <span className="text-terracotta" aria-hidden="true">⟳</span>
                        <span>Album cover</span>
                      </div>
                    </div>

                    {/* Back Face: Official Song Album Cover (Soft Rounded, Zero Lines) */}
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: prefersReducedMotion
                          ? "none"
                          : "rotateY(180deg) translateZ(1px)",
                        opacity: prefersReducedMotion && !isFlipped ? 0 : 1,
                      }}
                      className="absolute inset-0 w-full h-full rounded-[20px] bg-ink overflow-hidden flex flex-col justify-between p-4 sm:p-5 text-paper gap-3"
                    >
                      <div className="flex items-center justify-between text-[0.6875rem] font-mono uppercase tracking-[0.14em] text-sand">
                        <span className="text-terracotta">Track 0{activeIdx + 1}</span>
                        <span className="truncate max-w-[140px] sm:max-w-none">{currentTrack.album}</span>
                      </div>

                      <div className="relative w-full flex-1 rounded-[14px] overflow-hidden">
                        <SkeletonImage
                          src={currentTrack.coverSrc}
                          alt={`${currentTrack.songTitle} album cover`}
                          fill
                          sizes="(max-width: 768px) 85vw, 500px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex items-end justify-between gap-3">
                        <div className="flex flex-col min-w-0">
                          <span className="font-serif text-lg text-paper leading-tight truncate">
                            {currentTrack.songTitle}
                          </span>
                          <span className="text-[0.9375rem] font-sans text-sand truncate">
                            {currentTrack.artist}
                          </span>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-paper/15 text-paper text-[0.6875rem] font-mono uppercase tracking-[0.12em] whitespace-nowrap shrink-0">
                          ⟳ Artwork
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Floating Audio Player Dock */}
          <SpotifyPlatePlayer
            tracks={carouselItems}
            activeIdx={activeIdx}
            onTrackChange={handleTrackChange}
            onPlayStateChange={handlePlayStateChange}
            isFocusOpen={isFocusOpen}
            onToggleFocus={handleToggleFocus}
            isFlipped={isFlipped}
            onToggleFlip={handleToggleFlip}
          />

          {/* Soft Borderless Plate Stepper (Zero Horizontal Line) */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => carouselRef.current?.prev()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-paper-deep/80 text-ink hover:bg-paper-deep transition-[background-color,transform] duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] cursor-pointer focus-visible:outline-ink focus-visible:outline-2 text-[0.875rem] font-medium active:scale-[0.97]"
            >
              <span aria-hidden="true">←</span>
              <span>Prev plate</span>
            </button>
            <button
              type="button"
              onClick={() => carouselRef.current?.next()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-paper-deep/80 text-ink hover:bg-paper-deep transition-[background-color,transform] duration-[var(--dur-hover-out)] hover:duration-[var(--dur-hover-in)] cursor-pointer focus-visible:outline-ink focus-visible:outline-2 text-[0.875rem] font-medium active:scale-[0.97]"
            >
              <span>Next plate</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
