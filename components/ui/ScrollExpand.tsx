"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import "./ScrollExpand.css";

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

export interface ScrollExpandProps {
  src?: string;
  mobileSrc?: string;
  mediaType?: "image" | "video";
  poster?: string;
  alt?: string;
  title?: React.ReactNode;
  scrollHint?: string;
  startWidth?: number;
  mobileStartWidth?: number;
  startHeight?: number;
  mobileStartHeight?: number;
  startRadius?: number;
  endRadius?: number;
  mediaZoom?: number;
  scrollDistance?: number;
  holdDistance?: number;
  smoothing?: number;
  overlayScrim?: number;
  useWindowScroll?: boolean;
  enabled?: boolean;
  linkHref?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export default function ScrollExpand({
  src = "",
  mobileSrc,
  mediaType = "image",
  poster = "",
  alt = "",
  title = null,
  scrollHint = "",
  startWidth = 52,
  mobileStartWidth = 88,
  startHeight = 62,
  mobileStartHeight = 70,
  startRadius = 16,
  endRadius = 0,
  mediaZoom = 1.25,
  scrollDistance = 1.2,
  holdDistance = 0.3,
  smoothing = 0.1,
  overlayScrim = 0.05,
  useWindowScroll = false,
  enabled = true,
  linkHref,
  children,
  className = "",
  style,
  ...rest
}: ScrollExpandProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const [mediaLoaded, setMediaLoaded] = useState(false);

  const propsRef = useRef({
    startWidth,
    mobileStartWidth,
    startHeight,
    mobileStartHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
  });

  propsRef.current = {
    startWidth,
    mobileStartWidth,
    startHeight,
    mobileStartHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
  };

  const applyProgress = useCallback((p: number) => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;
    const c = propsRef.current;

    const e = smoothstep(0, 1, p);

    const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
    const effStartW = isMobile && c.mobileStartWidth ? c.mobileStartWidth : c.startWidth;
    const effStartH = isMobile && c.mobileStartHeight ? c.mobileStartHeight : c.startHeight;

    const w = effStartW + (100 - effStartW) * e;
    const h = effStartH + (100 - effStartH) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r = c.startRadius + (c.endRadius - c.startRadius) * e;
    frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;

    media.style.transform = `scale(${c.mediaZoom + (1 - c.mediaZoom) * e})`;

    if (scrimRef.current) scrimRef.current.style.opacity = `${c.overlayScrim * e}`;

    if (titleRef.current) {
      const out = smoothstep(0.25, 0.75, p);
      titleRef.current.style.opacity = `${1 - out}`;
      titleRef.current.style.transform = `translate3d(0, ${-36 * out}px, 0) scale(${1 + 0.04 * out})`;
      titleRef.current.style.pointerEvents = out > 0.5 ? "none" : "auto";
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.15, p);
      hintRef.current.style.opacity = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${10 * gone}px, 0)`;
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.7, 1, p);
      overlayRef.current.style.opacity = `${inn}`;
      overlayRef.current.style.transform = `translate3d(0, ${16 * (1 - inn)}px, 0)`;
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;
    let lastT = 0;
    let lastW = -1;
    let lastH = -1;

    const measure = () => {
      const c = propsRef.current;
      const w = root.clientWidth || stageH;
      const h = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      // iOS/Android toolbars resize innerHeight mid-scroll: ignore height-only jitter
      if (c.useWindowScroll && w === lastW && Math.abs(h - lastH) < 120 && stageH > 0) return;
      lastW = w;
      lastH = h;
      stageH = h;
      if (stageH <= 0) return;
      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`;

      stage.style.setProperty("--se-title-size", `${clamp(w * 0.05, 20, 64)}px`);
    };

    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    // Time-based easing: identical at 60Hz, but no 2x speed-up on 120Hz ProMotion screens
    const tick = (now: number) => {
      const c = propsRef.current;
      const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
      lastT = now;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-dt / c.smoothing);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      lastT = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, [applyProgress, useWindowScroll]);

  const media =
    mediaType === "video" ? (
      <video
        ref={mediaRef as React.RefObject<HTMLVideoElement>}
        className="scroll-expand__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
      />
    ) : mobileSrc ? (
      <picture className="contents">
        <source media="(max-width: 768px)" srcSet={mobileSrc} />
        <img
          ref={(el) => {
            mediaRef.current = el;
            if (el && el.complete && el.naturalWidth > 0) setMediaLoaded(true);
          }}
          className={`scroll-expand__media transition-opacity duration-300 ${mediaLoaded ? "opacity-100" : "opacity-0"}`}
          src={src}
          alt={alt}
          onLoad={() => setMediaLoaded(true)}
          onError={() => setMediaLoaded(true)}
          draggable={false}
        />
      </picture>
    ) : (
      <img
        ref={(el) => {
          mediaRef.current = el;
          if (el && el.complete && el.naturalWidth > 0) setMediaLoaded(true);
        }}
        className={`scroll-expand__media transition-opacity duration-300 ${mediaLoaded ? "opacity-100" : "opacity-0"}`}
        src={src}
        alt={alt}
        onLoad={() => setMediaLoaded(true)}
        onError={() => setMediaLoaded(true)}
        draggable={false}
      />
    );

  const frameContent = (
    <>
      {!mediaLoaded && mediaType === "image" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-paper-deep animate-skeleton pointer-events-none"
        />
      )}
      {media}
      <div ref={scrimRef} className="scroll-expand__scrim" />
      {children ? (
        <div ref={overlayRef} className="scroll-expand__overlay">
          {children}
        </div>
      ) : null}
    </>
  );

  return (
    <div
      ref={rootRef}
      className={`scroll-expand ${useWindowScroll ? "" : "scroll-expand--scroller"} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="scroll-expand__track">
        <div ref={stageRef} className="scroll-expand__stage">
          <div ref={frameRef} className="scroll-expand__frame">
            {linkHref ? (
              <Link
                href={linkHref}
                className="block w-full h-full cursor-pointer focus-visible:outline-ink focus-visible:outline-2"
                aria-label={alt || "Explore projects archive"}
              >
                {frameContent}
              </Link>
            ) : (
              frameContent
            )}
          </div>
          {title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}
          {scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
