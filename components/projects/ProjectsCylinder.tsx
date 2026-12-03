"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Renderer, Camera, Transform, Texture, Program, Mesh, Geometry } from "ogl";
import { Project } from "@/content/projects";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const CYLINDER_RADIUS = 2.6;
const RADIAL_SEGMENTS = 72;
const PARTICLE_COUNT = 12;
const PARTICLE_SEGMENTS = 20;
const PARTICLE_ANGLE_SPAN = 0.28;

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

function drawPlateCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  // Paper plate backdrop so transparent PNGs sit cleanly on white/cream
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
      // +sin/+cos so u increases left-to-right across the +Z front face (no mirrored text)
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

function createOrbitalArc(gl: Renderer["gl"], index: number, height: number) {
  const particleRadius = CYLINDER_RADIUS + 0.55;
  const linePositions: number[] = [];
  const startAngle = (index / PARTICLE_COUNT) * Math.PI * 2;
  const isTopHalf = index < PARTICLE_COUNT / 2;
  const yPos = isTopHalf
    ? height * 0.62 + (index % 3) * height * 0.12
    : -height * 0.78 + (index % 3) * height * 0.12;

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
    speed: 0.45 + (index % 4) * 0.25,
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
  const activeIdxRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const sourceProjects = useMemo(
    () => projects.filter((p) => Boolean(p.image)),
    [projects]
  );

  // Ensure enough panels wrap smoothly around the cylinder even for filtered subsets
  const panels = useMemo(() => {
    if (!sourceProjects.length) return [];
    const minPanels = 10;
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
  }, [sourceProjects.length]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const stageEl = stageRef.current;
    const trackEl = trackRef.current;
    if (!canvasEl || !stageEl || !trackEl || !panels.length) {
      setIsLoading(false);
      return;
    }

    let isActive = true;
    let rafId: number | undefined;
    let isInView = true;
    let sceneReady = false;
    setIsLoading(true);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new Renderer({
      canvas: canvasEl,
      width: stageEl.clientWidth || window.innerWidth,
      height: stageEl.clientHeight || window.innerHeight * 0.65,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: true,
      antialias: true,
    });
    const gl = renderer.gl;
    // Transparent canvas so the site's #FEFEF9 / white canvas shows directly behind the cylinder
    gl.clearColor(0, 0, 0, 0);
    gl.disable(gl.CULL_FACE);

    const numPanels = panels.length;
    const circumference = 2 * Math.PI * CYLINDER_RADIUS;
    const baseHeight = Math.min(1.85, Math.max(1.05, (circumference / numPanels) * 1.38));
    const panelHeight = (stageEl.clientWidth || window.innerWidth) < 640
      ? Math.min(2.05, Math.max(1.25, baseHeight * 1.2))
      : baseHeight;

    const getResponsiveDims = () => {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight * 0.62;
      const aspect = Math.max(0.42, w / Math.max(1, h));
      const isMobile = w < 768;
      const fov = w < 640 ? 48 : 40;
      const halfTan = Math.tan((fov * Math.PI) / 360);
      const widthFitMult = w < 640 ? 1.02 : 1.28;
      const fitHorizontal = (CYLINDER_RADIUS * widthFitMult) / (halfTan * Math.min(aspect, 1.35));
      const fitVertical = (panelHeight * 1.38) / halfTan;
      const camZ = Math.max(5.2, fitHorizontal, fitVertical);
      return { w, h, aspect, fov, camZ, isMobile };
    };

    let dims = getResponsiveDims();
    const camera = new Camera(gl, { fov: dims.fov, aspect: dims.aspect });
    camera.position.set(0, 0, dims.camZ);
    const scene = new Transform();

    const geometry = createCylinderGeometry(gl, CYLINDER_RADIUS, panelHeight);
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const safeTexLimit = Math.min(maxTex, dims.isMobile ? 4096 : 8192);
    const tileW = Math.max(128, Math.floor(safeTexLimit / numPanels));
    const atlasW = tileW * numPanels;
    const atlasH = Math.min(768, Math.max(256, Math.round(tileW * 1.25)));

    const atlas = document.createElement("canvas");
    atlas.width = atlasW;
    atlas.height = atlasH;
    const ctx = atlas.getContext("2d", { alpha: false });

    const imageTags: HTMLImageElement[] = [];
    const loadedImgs: HTMLImageElement[] = new Array(numPanels);
    let loadedCount = 0;
    let textureObj: Texture | null = null;
    let cylinderMesh: Mesh | null = null;
    let tl: gsap.core.Timeline | null = null;

    const particles: Array<{
      mesh: Mesh;
      baseAngle: number;
      yPos: number;
      speed: number;
      radius: number;
    }> = [];

    const cameraAnim = { x: 0, y: 0, z: dims.camZ };
    const startRotY = -((0.5 / numPanels) * Math.PI * 2);
    let lastRotY = startRotY;

    const updateDims = () => {
      const prevW = dims.w;
      dims = getResponsiveDims();
      if (dims.isMobile && Math.abs(dims.w - prevW) < 2) return;
      renderer.setSize(dims.w, dims.h);
      camera.perspective({ fov: dims.fov, aspect: dims.aspect });
      cameraAnim.z = dims.camZ;
    };
    window.addEventListener("resize", updateDims, { passive: true });

    const animate = () => {
      if (!isActive) return;
      if (!isInView) {
        rafId = undefined;
        return;
      }
      rafId = requestAnimationFrame(animate);

      camera.position.set(cameraAnim.x, cameraAnim.y, cameraAnim.z);
      camera.lookAt([0, 0, 0]);

      if (cylinderMesh) {
        const rotY = cylinderMesh.rotation.y;
        const delta = rotY - lastRotY;
        lastRotY = rotY;
        const speed = Math.abs(delta) * 100;
        const rotating = Math.abs(delta) > 1e-4;

        // Track whichever panel faces +Z camera right now
        const uFront = (((-rotY) / (Math.PI * 2)) % 1 + 1) % 1;
        const panelIdx = Math.floor(uFront * numPanels) % numPanels;
        const srcIdx = panels[panelIdx]?.sourceIdx ?? 0;
        if (srcIdx !== activeIdxRef.current) {
          activeIdxRef.current = srcIdx;
          setActiveIndex(srcIdx);
        }

        particles.forEach((p) => {
          const targetOp = rotating ? Math.min(speed * 2.4, 0.32) : 0;
          const curOp = p.mesh.program.uniforms.uOpacity.value as number;
          p.mesh.program.uniforms.uOpacity.value = curOp + (targetOp - curOp) * 0.14;
          if (rotating) {
            p.baseAngle += delta * p.speed * 1.4;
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
      }

      renderer.render({ scene, camera });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView && isActive && sceneReady && rafId === undefined) {
          animate();
        }
      },
      { threshold: 0 }
    );
    observer.observe(canvasEl);

    const buildScene = () => {
      if (!isActive || !ctx) return;
      ctx.fillStyle = "#FEFEF9";
      ctx.fillRect(0, 0, atlasW, atlasH);

      for (let i = 0; i < numPanels; i++) {
        const imgEl = loadedImgs[i];
        if (imgEl && imgEl.naturalWidth > 0) {
          const x0 = Math.floor((i / numPanels) * atlasW);
          const x1 = Math.floor(((i + 1) / numPanels) * atlasW);
          drawPlateCover(ctx, imgEl, x0, 0, x1 - x0, atlasH);
        }
      }

      textureObj = new Texture(gl, {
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

      cylinderMesh = new Mesh(gl, { geometry, program });
      cylinderMesh.setParent(scene);
      cylinderMesh.rotation.y = startRotY;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const arc = createOrbitalArc(gl, i, panelHeight);
        const lineProgram = new Program(gl, {
          vertex: PARTICLE_VERT,
          fragment: PARTICLE_FRAG,
          uniforms: {
            uColor: { value: [0.11, 0.1, 0.09] },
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

      setIsLoading(false);

      if (!reducedMotion) {
        const orbitScale = dims.isMobile ? 0.35 : 0.78;
        const totalSpin = -(Math.PI * 2 * (1 + 1 / numPanels));
        tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackEl,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.9,
          },
        });

        tl.to(cameraAnim, { x: 0, y: 0.9 * orbitScale, z: dims.camZ * 0.92, duration: 2, ease: "sine.inOut" })
          .to(cameraAnim, { x: 0.9 * orbitScale, y: 0.3 * orbitScale, z: dims.camZ * 0.86, duration: 2.5, ease: "power1.inOut" })
          .to(cameraAnim, { x: -0.9 * orbitScale, y: -0.45 * orbitScale, z: dims.camZ * 0.94, duration: 2.5, ease: "power1.inOut" })
          .to(cameraAnim, { x: 0, y: 0, z: dims.camZ, duration: 1.5, ease: "sine.out" });

        tl.to(cylinderMesh.rotation, { y: startRotY + totalSpin, duration: 8.5, ease: "none" }, 0);
      }

      sceneReady = true;
      if (isInView) animate();
    };

    const uniqueByUrl = new Map<string, HTMLImageElement>();
    panels.forEach((panel, idx) => {
      const src = panel.project.image!;
      const cached = uniqueByUrl.get(src);
      if (cached) {
        if (cached.complete) {
          loadedImgs[idx] = cached;
          loadedCount++;
          if (loadedCount === numPanels) buildScene();
        } else {
          cached.addEventListener("load", () => {
            if (!isActive) return;
            loadedImgs[idx] = cached;
            loadedCount++;
            if (loadedCount === numPanels) buildScene();
          });
          cached.addEventListener("error", () => {
            if (!isActive) return;
            loadedCount++;
            if (loadedCount === numPanels) buildScene();
          });
        }
        return;
      }

      const img = new window.Image();
      img.crossOrigin = "anonymous";
      uniqueByUrl.set(src, img);
      imageTags.push(img);

      img.onload = () => {
        if (!isActive) return;
        loadedImgs[idx] = img;
        loadedCount++;
        if (loadedCount === numPanels) buildScene();
      };
      img.onerror = () => {
        if (!isActive) return;
        loadedCount++;
        if (loadedCount === numPanels) buildScene();
      };
      img.src = src;
    });

    return () => {
      isActive = false;
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", updateDims);
      imageTags.forEach((img) => {
        img.onload = null;
        img.onerror = null;
        img.src = "";
      });
      if (tl) {
        tl.scrollTrigger?.kill();
        tl.kill();
      }
      geometry.remove();
      particles.forEach((p) => p.mesh.geometry.remove());
    };
  }, [panels]);

  const activeProject = sourceProjects[activeIndex] ?? sourceProjects[0];

  const stepToIndex = (nextIdx: number) => {
    const track = trackRef.current;
    if (!track || !sourceProjects.length) return;
    const clamped = ((nextIdx % sourceProjects.length) + sourceProjects.length) % sourceProjects.length;
    setActiveIndex(clamped);
    activeIdxRef.current = clamped;

    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const ratio = sourceProjects.length > 1 ? clamped / sourceProjects.length : 0;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const targetY = trackTop + ratio * scrollable;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.9 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  if (!activeProject) return null;

  return (
    <section
      ref={trackRef}
      aria-label="Projects 3D Cylinder Showcase"
      className="relative w-full h-[340svh] sm:h-[400svh] bg-paper"
    >
      <div className="sticky top-[68px] sm:top-[76px] h-[calc(100svh-68px)] sm:h-[calc(100svh-76px)] w-full flex flex-col justify-between bg-paper overflow-hidden pb-4 sm:pb-6">
        {/* Top HUD Strip */}
        <div className="flex items-center justify-between pt-2 sm:pt-3 meta-label text-muted shrink-0">
          <span className="tabular-nums text-ink">
            {String(activeIndex + 1).padStart(2, "0")} / {String(sourceProjects.length).padStart(2, "0")}
          </span>
          <span className="hidden sm:inline">SCROLL TO ROTATE · CLICK TO INSPECT</span>
          <span className="sm:hidden">SCROLL TO ROTATE</span>
        </div>

        {/* 3D WebGL Cylinder Stage */}
        <div
          ref={stageRef}
          onClick={() => router.push(`/work/${activeProject.slug}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              router.push(`/work/${activeProject.slug}`);
            }
          }}
          aria-label={`Open ${activeProject.title} case study`}
          className="relative flex-1 min-h-0 w-full cursor-pointer bg-paper"
        >
          {isLoading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-paper">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-ink border-t-transparent" />
            </div>
          )}
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        {/* Active Project Editorial Controls */}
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
