"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Renderer, Camera, Transform, Texture, Program, Mesh, Geometry } from "ogl";
import { Project } from "@/content/projects";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const RADIAL_SEGMENTS = 72;
const PARTICLE_COUNT = 12;
const PARTICLE_SEGMENTS = 20;
const PARTICLE_ANGLE_SPAN = 0.3;
const FULL_TURNS = 2;

const CYLINDER_VERT = /* glsl */ `
  attribute vec2 uv;
  attribute vec3 position;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CYLINDER_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(tMap, vUv);
  }
`;

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 position;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`;

function toAtlasImageUrl(src: string): string {
  if (!src.includes("ik.imagekit.io") || src.includes("tr=")) return src;
  return `${src}${src.includes("?") ? "&" : "?"}tr=w-520,q-82,f-webp`;
}

function drawPlateCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = "#FEFEF9";
  ctx.fillRect(x, y, w, h);

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  const inset = Math.max(2, Math.round(w * 0.015));
  ctx.save();
  ctx.translate(x + inset, y + h);
  ctx.scale(1, -1);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, Math.max(1, w - inset * 2), h);
  ctx.restore();
}

function createCylinderGeometry(gl: Renderer["gl"], radius: number, height: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let y = 0; y <= 1; y++) {
    const v = y;
    const yPos = (v - 0.5) * height;
    for (let x = 0; x <= RADIAL_SEGMENTS; x++) {
      const u = x / RADIAL_SEGMENTS;
      const theta = u * Math.PI * 2;
      const xPos = Math.sin(theta) * radius;
      const zPos = Math.cos(theta) * radius;
      positions.push(xPos, yPos, zPos);
      uvs.push(u, 1 - v);
    }
  }

  for (let x = 0; x < RADIAL_SEGMENTS; x++) {
    const a = x;
    const b = a + RADIAL_SEGMENTS + 1;
    const c = a + 1;
    const d = b + 1;
    indices.push(a, b, c, b, d, c);
  }

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    uv: { size: 2, data: new Float32Array(uvs) },
    index: { data: new Uint16Array(indices) },
  });
}

function createOrbitalArc(gl: Renderer["gl"], index: number, radius: number, height: number) {
  const particleRadius = radius + 0.65;
  const linePositions: number[] = [];
  const startAngle = (index / PARTICLE_COUNT) * Math.PI * 2;
  const isTopHalf = index < PARTICLE_COUNT / 2;
  const yPos = isTopHalf
    ? height * 0.62 + (index % 3) * height * 0.14
    : -height * 0.78 + (index % 3) * height * 0.14;

  for (let j = 0; j <= PARTICLE_SEGMENTS; j++) {
    const t = j / PARTICLE_SEGMENTS;
    const angle = startAngle + PARTICLE_ANGLE_SPAN * t;
    linePositions.push(Math.sin(angle) * particleRadius, yPos, Math.cos(angle) * particleRadius);
  }

  return {
    geometry: new Geometry(gl, {
      position: { size: 3, data: new Float32Array(linePositions) },
    }),
    baseAngle: startAngle,
    yPos,
    speed: 0.55 + (index % 4) * 0.28,
    radius: particleRadius,
  };
}

interface ProjectsCylinderProps {
  projects: Project[];
}

export function ProjectsCylinder({ projects }: ProjectsCylinderProps) {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const activeIdxRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const dragTargetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const movedDistRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const sourceProjects = useMemo(
    () => projects.filter((p) => Boolean(p.image)),
    [projects]
  );

  const panels = useMemo(() => {
    if (!sourceProjects.length) return [];
    const minPanels = 12;
    const out: { project: Project; sourceIdx: number }[] = [];
    const targetCount =
      sourceProjects.length >= minPanels
        ? sourceProjects.length
        : Math.ceil(minPanels / sourceProjects.length) * sourceProjects.length;
    for (let i = 0; i < targetCount; i++) {
      const sourceIdx = i % sourceProjects.length;
      out.push({ project: sourceProjects[sourceIdx], sourceIdx });
    }
    return out;
  }, [sourceProjects]);

  useEffect(() => {
    setActiveIndex(0);
    activeIdxRef.current = 0;
    dragOffsetRef.current = 0;
    dragTargetRef.current = 0;
  }, [sourceProjects]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const stageEl = stageRef.current;
    const trackEl = trackRef.current;
    if (!canvasEl || !stageEl || !trackEl || !panels.length) return;

    let isActive = true;
    let rafId: number | undefined;
    let isInView = true;

    const numPanels = panels.length;
    // Wide, bold cylinder so each project panel reads large and cinematic on both mobile & desktop
    const radius = Math.min(3.8, Math.max(2.5, (numPanels * 1.02) / (Math.PI * 2)));
    const panelWidth = (Math.PI * 2 * radius) / numPanels;
    const panelHeight = Math.min(2.1, Math.max(1.55, panelWidth * 1.65));

    const renderer = new Renderer({
      canvas: canvasEl,
      width: stageEl.clientWidth || window.innerWidth,
      height: stageEl.clientHeight || window.innerHeight * 0.7,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: true,
      antialias: true,
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.disable(gl.CULL_FACE);

    const getResponsiveDims = () => {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight * 0.68;
      const aspect = Math.max(0.45, w / Math.max(1, h));
      const isMobile = w < 768;
      const fov = isMobile ? 48 : 45;
      const halfTan = Math.tan((fov * Math.PI) / 360);
      // Position camera close to the curved front face so cards fill the viewport dramatically
      const frontViewDesktop = radius + Math.max(2.7, panelHeight * 1.55);
      const frontViewMobile = radius + Math.max(3.6, (panelWidth * 2.15) / (halfTan * aspect));
      const minVerticalDist = radius + (panelHeight * 0.85) / halfTan;
      const camZ = Math.max(minVerticalDist, isMobile ? frontViewMobile : frontViewDesktop);
      return { w, h, aspect, fov, camZ, isMobile };
    };

    let dims = getResponsiveDims();
    const camera = new Camera(gl, { fov: dims.fov, aspect: dims.aspect });
    camera.position.set(0, 0, dims.camZ);
    const scene = new Transform();

    const geometry = createCylinderGeometry(gl, radius, panelHeight);
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const safeTexLimit = Math.min(maxTex, dims.isMobile ? 4096 : 8192);
    const tileW = Math.max(128, Math.floor(safeTexLimit / numPanels));
    const atlasW = tileW * numPanels;
    const atlasH = Math.min(896, Math.max(320, Math.round(tileW * 1.45)));

    const atlas = document.createElement("canvas");
    atlas.width = atlasW;
    atlas.height = atlasH;
    const ctx = atlas.getContext("2d", { alpha: false });

    if (ctx) {
      ctx.fillStyle = "#FEFEF9";
      ctx.fillRect(0, 0, atlasW, atlasH);
      for (let i = 0; i < numPanels; i++) {
        const x0 = Math.floor((i / numPanels) * atlasW);
        const x1 = Math.floor(((i + 1) / numPanels) * atlasW);
        const inset = Math.max(2, Math.round((x1 - x0) * 0.015));
        ctx.fillStyle = "#F6F5EE";
        ctx.fillRect(x0 + inset, 0, Math.max(1, x1 - x0 - inset * 2), atlasH);
      }
    }

    const textureObj = new Texture(gl, {
      wrapS: gl.REPEAT,
      wrapT: gl.CLAMP_TO_EDGE,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      generateMipmaps: false,
    });
    textureObj.image = atlas;
    textureObj.needsUpdate = true;

    const program = new Program(gl, {
      vertex: CYLINDER_VERT,
      fragment: CYLINDER_FRAG,
      uniforms: { tMap: { value: textureObj } },
      cullFace: null,
    });

    const cylinderMesh = new Mesh(gl, { geometry, program });
    cylinderMesh.setParent(scene);

    const startRotY = -((0.5 / numPanels) * Math.PI * 2);
    const scrollState = { rot: startRotY };
    cylinderMesh.rotation.y = startRotY;

    const particles: Array<{
      mesh: Mesh;
      baseAngle: number;
      yPos: number;
      speed: number;
      radius: number;
    }> = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const arc = createOrbitalArc(gl, i, radius, panelHeight);
      const lineProgram = new Program(gl, {
        vertex: PARTICLE_VERT,
        fragment: PARTICLE_FRAG,
        uniforms: {
          uColor: { value: [0.52, 0.49, 0.44] },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthTest: true,
      });
      const mesh = new Mesh(gl, {
        geometry: arc.geometry,
        program: lineProgram,
        mode: gl.LINE_STRIP,
      });
      mesh.setParent(scene);
      particles.push({ mesh, baseAngle: arc.baseAngle, yPos: arc.yPos, speed: arc.speed, radius: arc.radius });
    }

    const cameraAnim = { x: 0, y: 0, z: dims.camZ };
    const orbitScale = dims.isMobile ? 0.52 : 1;
    const totalSpin = -(Math.PI * 2 * FULL_TURNS);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: trackEl,
        start: "top 120px",
        end: "bottom bottom",
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
    tlRef.current = tl;

    // Sweeping SushCinematicCarousel 5-beat camera orbit scaled cleanly around the cylinder radius
    tl.to(cameraAnim, { x: 0, y: 0, z: dims.camZ, duration: 0.8, ease: "sine.inOut" })
      .to(cameraAnim, { x: 0, y: 3.4 * orbitScale, z: Math.max(radius + 2.1, dims.camZ * 0.9), duration: 1.4, ease: "power2.inOut" })
      .to(cameraAnim, { x: 1.4 * orbitScale, y: 1.4 * orbitScale, z: radius + 1.85, duration: 2.0, ease: "power1.inOut" })
      .to(cameraAnim, { x: 0.4 * orbitScale, y: -0.2 * orbitScale, z: radius + 1.55, duration: 2.6, ease: "power1.inOut" })
      .to(cameraAnim, { x: -3.8 * orbitScale, y: -0.7 * orbitScale, z: dims.camZ, duration: 1.7, ease: "power2.out" });

    tl.to(scrollState, { rot: startRotY + totalSpin, duration: 8.5, ease: "none" }, 0);
    ScrollTrigger.refresh();

    let lastRotY = startRotY;
    const updateDims = () => {
      const prevW = dims.w;
      dims = getResponsiveDims();
      if (dims.isMobile && Math.abs(dims.w - prevW) < 2) return;
      renderer.setSize(dims.w, dims.h);
      camera.perspective({ fov: dims.fov, aspect: dims.aspect });
      cameraAnim.z = dims.camZ;
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", updateDims, { passive: true });

    const animate = () => {
      if (!isActive) return;
      if (!isInView) {
        rafId = undefined;
        return;
      }
      rafId = requestAnimationFrame(animate);

      dragOffsetRef.current += (dragTargetRef.current - dragOffsetRef.current) * 0.14;
      const rotY = scrollState.rot + dragOffsetRef.current;
      cylinderMesh.rotation.y = rotY;

      camera.position.set(cameraAnim.x, cameraAnim.y, cameraAnim.z);
      camera.lookAt([0, 0, 0]);

      const delta = rotY - lastRotY;
      lastRotY = rotY;
      const speed = Math.abs(delta) * 100;
      const rotating = Math.abs(delta) > 1e-4;

      const uFront = (((-rotY) / (Math.PI * 2)) % 1 + 1) % 1;
      const panelIdx = Math.floor(uFront * numPanels) % numPanels;
      const srcIdx = panels[panelIdx]?.sourceIdx ?? 0;
      if (srcIdx !== activeIdxRef.current) {
        activeIdxRef.current = srcIdx;
        setActiveIndex(srcIdx);
      }

      particles.forEach((p) => {
        const targetOp = rotating ? Math.min(speed * 1.8, 0.22) : 0;
        const curOp = p.mesh.program.uniforms.uOpacity.value as number;
        p.mesh.program.uniforms.uOpacity.value = curOp + (targetOp - curOp) * 0.15;
        if (rotating) {
          p.baseAngle += delta * p.speed * 1.5;
          const pos = p.mesh.geometry.attributes.position.data as Float32Array;
          for (let j = 0; j <= PARTICLE_SEGMENTS; j++) {
            const t = j / PARTICLE_SEGMENTS;
            const a = p.baseAngle + PARTICLE_ANGLE_SPAN * t;
            pos[j * 3] = Math.sin(a) * p.radius;
            pos[j * 3 + 1] = p.yPos;
            pos[j * 3 + 2] = Math.cos(a) * p.radius;
          }
          p.mesh.geometry.attributes.position.needsUpdate = true;
        }
      });

      renderer.render({ scene, camera });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView && isActive && rafId === undefined) animate();
      },
      { threshold: 0 }
    );
    observer.observe(canvasEl);
    animate();

    const imageTags: HTMLImageElement[] = [];
    const paintPanel = (idx: number, imgEl: HTMLImageElement) => {
      if (!isActive || !ctx || imgEl.naturalWidth <= 0) return;
      const x0 = Math.floor((idx / numPanels) * atlasW);
      const x1 = Math.floor(((idx + 1) / numPanels) * atlasW);
      drawPlateCover(ctx, imgEl, x0, 0, x1 - x0, atlasH);
      textureObj.needsUpdate = true;
    };

    const byUrl = new Map<string, HTMLImageElement>();
    panels.forEach((panel, idx) => {
      const src = toAtlasImageUrl(panel.project.image!);
      const existing = byUrl.get(src);
      if (existing) {
        if (existing.complete && existing.naturalWidth > 0) paintPanel(idx, existing);
        else existing.addEventListener("load", () => paintPanel(idx, existing));
        return;
      }
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      byUrl.set(src, img);
      imageTags.push(img);
      img.onload = () => paintPanel(idx, img);
      img.src = src;
    });

    let startX = 0;
    let startTarget = 0;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      movedDistRef.current = 0;
      startX = e.clientX;
      startTarget = dragTargetRef.current;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - startX;
      movedDistRef.current = Math.max(movedDistRef.current, Math.abs(dx));
      dragTargetRef.current = startTarget + (dx / Math.max(240, stageEl.clientWidth)) * Math.PI * 1.4;
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };
    stageEl.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    return () => {
      isActive = false;
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", updateDims);
      stageEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      imageTags.forEach((img) => {
        img.onload = null;
        img.src = "";
      });
      tl.scrollTrigger?.kill();
      tl.kill();
      if (tlRef.current === tl) tlRef.current = null;
      geometry.remove();
      particles.forEach((p) => p.mesh.geometry.remove());
    };
  }, [panels]);

  const activeProject = sourceProjects[activeIndex] ?? sourceProjects[0];

  const stepToIndex = (nextIdx: number) => {
    const st = tlRef.current?.scrollTrigger;
    const track = trackRef.current;
    if (!track || !sourceProjects.length) return;
    const total = sourceProjects.length;
    const clamped = ((nextIdx % total) + total) % total;
    dragTargetRef.current = 0;

    // One panel step along the FULL_TURNS runway lands dead-center on panel `clamped`
    const panelProgress = clamped / (panels.length * FULL_TURNS);
    const startY = st ? st.start : track.getBoundingClientRect().top + window.scrollY - 120;
    const endY = st ? st.end : track.getBoundingClientRect().top + window.scrollY + Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = startY + panelProgress * Math.max(1, endY - startY);

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.7 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  if (!activeProject) return null;

  return (
    <section
      ref={trackRef}
      aria-label="Projects 3D Cylinder Showcase"
      className="relative w-full h-[380svh] sm:h-[460svh] bg-paper"
    >
      <div className="sticky top-[68px] sm:top-[76px] h-[calc(100svh-68px)] sm:h-[calc(100svh-76px)] w-full flex flex-col justify-between bg-paper overflow-hidden pb-4 sm:pb-6">
        <div className="flex items-center justify-between pt-2 sm:pt-3 meta-label text-muted shrink-0">
          <span className="tabular-nums text-ink">
            {String(activeIndex + 1).padStart(2, "0")} / {String(sourceProjects.length).padStart(2, "0")}
          </span>
          <span className="hidden sm:inline">SCROLL OR DRAG TO ROTATE · CLICK TO INSPECT</span>
          <span className="sm:hidden">SCROLL OR SWIPE · TAP TO OPEN</span>
        </div>

        <div
          ref={stageRef}
          onClick={() => {
            if (movedDistRef.current < 8) router.push(`/work/${activeProject.slug}`);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              router.push(`/work/${activeProject.slug}`);
            }
          }}
          aria-label={`Open ${activeProject.title} case study`}
          className="relative flex-1 min-h-0 w-full cursor-grab active:cursor-grabbing bg-paper touch-pan-y select-none"
        >
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        <div className="shrink-0 border-t border-hairline pt-2.5 sm:pt-4 flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-5 bg-paper">
          <div className="flex flex-col gap-0.5 sm:gap-1 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="font-serif text-lg sm:text-2xl text-terracotta tabular-nums">
                {activeProject.index}
              </span>
              <span className="meta-label text-muted truncate">{activeProject.category}</span>
            </div>
            <h2 className="font-serif text-xl sm:text-3xl md:text-4xl text-ink font-normal leading-tight truncate">
              {activeProject.title}
            </h2>
            <p className="body-sm text-body text-xs sm:text-[0.9375rem] line-clamp-1 max-w-[58ch]">
              {activeProject.subtitle || activeProject.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            <div className="inline-flex items-center rounded-pill border border-hairline-strong bg-paper-soft overflow-hidden">
              <button
                type="button"
                onClick={() => stepToIndex(activeIndex - 1)}
                aria-label="Previous project"
                className="px-3 sm:px-3.5 py-2 text-xs font-mono text-ink hover:text-terracotta transition-colors cursor-pointer min-h-[38px] sm:min-h-[40px]"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => stepToIndex(activeIndex + 1)}
                aria-label="Next project"
                className="px-3 sm:px-3.5 py-2 text-xs font-mono text-ink hover:text-terracotta border-l border-hairline-strong transition-colors cursor-pointer min-h-[38px] sm:min-h-[40px]"
              >
                →
              </button>
            </div>

            <Link
              href={`/work/${activeProject.slug}`}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-pill bg-ink text-on-ink hover:bg-terracotta text-[0.6875rem] sm:text-xs font-mono font-semibold tracking-wider uppercase transition-colors min-h-[38px] sm:min-h-[40px]"
            >
              <span>CASE STUDY</span>
              <span aria-hidden="true">→</span>
            </Link>

            {(activeProject.links.live || activeProject.links.marketplace || activeProject.links.repo) && (
              <a
                href={activeProject.links.live || activeProject.links.marketplace || activeProject.links.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-pill border border-hairline-strong hover:border-ink bg-paper-soft text-ink text-[0.6875rem] sm:text-xs font-mono uppercase tracking-wider transition-colors min-h-[38px] sm:min-h-[40px]"
              >
                <span>OPEN</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
