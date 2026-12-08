"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Renderer, Camera, Transform, Texture, Program, Mesh, Geometry } from "ogl";
import { Project } from "@/content/projects";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const RADIAL_SEGMENTS = 64;
const PARTICLE_COUNT = 12;
const PARTICLE_SEGMENTS = 18;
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
  precision mediump float;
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
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`;

function toAtlasImageUrl(src: string, mobile: boolean): string {
  if (!src.includes("ik.imagekit.io") || src.includes("tr=")) return src;
  const w = 520;
  const q = mobile ? 80 : 82;
  return `${src}${src.includes("?") ? "&" : "?"}tr=w-${w},q-${q},f-webp`;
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
  const positions = new Float32Array((RADIAL_SEGMENTS + 1) * 2 * 3);
  const uvs = new Float32Array((RADIAL_SEGMENTS + 1) * 2 * 2);
  const indices = new Uint16Array(RADIAL_SEGMENTS * 6);

  let pIdx = 0;
  let uIdx = 0;
  for (let y = 0; y <= 1; y++) {
    const yPos = (y - 0.5) * height;
    for (let x = 0; x <= RADIAL_SEGMENTS; x++) {
      const u = x / RADIAL_SEGMENTS;
      const theta = u * Math.PI * 2;
      positions[pIdx++] = Math.sin(theta) * radius;
      positions[pIdx++] = yPos;
      positions[pIdx++] = Math.cos(theta) * radius;
      uvs[uIdx++] = u;
      uvs[uIdx++] = 1 - y;
    }
  }

  let iIdx = 0;
  for (let x = 0; x < RADIAL_SEGMENTS; x++) {
    const a = x;
    const b = a + RADIAL_SEGMENTS + 1;
    const c = a + 1;
    const d = b + 1;
    indices[iIdx++] = a;
    indices[iIdx++] = b;
    indices[iIdx++] = c;
    indices[iIdx++] = b;
    indices[iIdx++] = d;
    indices[iIdx++] = c;
  }

  return new Geometry(gl, {
    position: { size: 3, data: positions },
    uv: { size: 2, data: uvs },
    index: { data: indices },
  });
}

function createOrbitalArc(gl: Renderer["gl"], index: number, radius: number, height: number) {
  const particleRadius = radius + 0.65;
  const linePositions = new Float32Array((PARTICLE_SEGMENTS + 1) * 3);
  const startAngle = (index / PARTICLE_COUNT) * Math.PI * 2;
  const isTopHalf = index < PARTICLE_COUNT / 2;
  const yPos = isTopHalf
    ? height * 0.62 + (index % 3) * height * 0.14
    : -height * 0.78 + (index % 3) * height * 0.14;

  for (let j = 0; j <= PARTICLE_SEGMENTS; j++) {
    const angle = startAngle + PARTICLE_ANGLE_SPAN * (j / PARTICLE_SEGMENTS);
    linePositions[j * 3] = Math.sin(angle) * particleRadius;
    linePositions[j * 3 + 1] = yPos;
    linePositions[j * 3 + 2] = Math.cos(angle) * particleRadius;
  }

  return {
    geometry: new Geometry(gl, { position: { size: 3, data: linePositions } }),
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
  const wakeRef = useRef<(() => void) | null>(null);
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
    let needsRender = true;
    let uploadTimer: number | undefined;

    const numPanels = panels.length;
    const radius = Math.min(3.8, Math.max(2.5, (numPanels * 1.02) / (Math.PI * 2)));
    const panelWidth = (Math.PI * 2 * radius) / numPanels;
    const baseHeight = Math.min(2.1, Math.max(1.55, panelWidth * 1.65));
    const initW = stageEl.clientWidth || window.innerWidth;
    const panelHeight = initW < 640 ? Math.min(1.82, Math.max(1.48, baseHeight * 1.04)) : baseHeight;

    const renderer = new Renderer({
      canvas: canvasEl,
      width: initW,
      height: stageEl.clientHeight || window.innerHeight * 0.65,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    canvasEl.style.width = "100%";
    canvasEl.style.height = "100%";
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.disable(gl.CULL_FACE);

    const getResponsiveDims = () => {
      const w = Math.max(240, stageEl.clientWidth || window.innerWidth);
      const h = Math.max(160, stageEl.clientHeight || window.innerHeight * 0.6);
      const aspect = Math.max(0.42, w / h);
      const isMobile = w < 768;
      const isCompactH = h < 340;
      const fov = isMobile ? (aspect < 0.72 ? 44 : 45) : 45;
      const halfTan = Math.tan((fov * Math.PI) / 360);
      const frontViewDesktop = radius + Math.max(2.7, panelHeight * 1.55);
      const minVerticalDist = radius + (panelHeight * (isCompactH ? 0.96 : 0.85)) / halfTan;
      if (isMobile) {
        const mobileDistH = (panelWidth * 0.98) / (halfTan * aspect);
        const mobileDistV = (panelHeight * (isCompactH ? 0.96 : 0.84)) / halfTan;
        const mobileFrontDist = Math.min(4.45, Math.max(3.15, mobileDistH * 1.08, mobileDistV));
        return { w, h, aspect, fov, camZ: radius + mobileFrontDist, isMobile };
      }
      const camZ = Math.max(minVerticalDist, frontViewDesktop);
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
    const atlasH = Math.min(dims.isMobile ? 512 : 896, Math.max(256, Math.round(tileW * 1.45)));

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
      program: Program;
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
      particles.push({
        mesh,
        program: lineProgram,
        baseAngle: arc.baseAngle,
        yPos: arc.yPos,
        speed: arc.speed,
        radius: arc.radius,
      });
    }

    const cameraAnim = { x: 0, y: 0, z: dims.camZ };
    const orbitScale = dims.isMobile ? 0.45 : 1;
    const mobileBaseDist = Math.max(3.15, dims.camZ - radius);
    const totalSpin = -(Math.PI * 2 * FULL_TURNS);

    let lastRotY = startRotY;
    let lastCamX = 0;
    let lastCamY = 0;
    let lastCamZ = dims.camZ;

    const wake = () => {
      needsRender = true;
      if (isActive && isInView && rafId === undefined) {
        rafId = requestAnimationFrame(animate);
      }
    };
    wakeRef.current = wake;

    const tl = gsap.timeline({
      onUpdate: wake,
      scrollTrigger: {
        trigger: trackEl,
        start: dims.isMobile ? "top 74px" : "top 120px",
        end: "bottom bottom",
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: wake,
      },
    });
    tlRef.current = tl;

    if (dims.isMobile) {
      tl.to(cameraAnim, { x: 0, y: 0, z: dims.camZ, duration: 0.8, ease: "sine.inOut" })
        .to(cameraAnim, { x: 0, y: 1.45, z: radius + mobileBaseDist * 0.94, duration: 1.4, ease: "power2.inOut" })
        .to(cameraAnim, { x: 0.65, y: 0.62, z: radius + mobileBaseDist * 0.88, duration: 2.0, ease: "power1.inOut" })
        .to(cameraAnim, { x: 0.2, y: -0.15, z: radius + mobileBaseDist * 0.84, duration: 2.6, ease: "power1.inOut" })
        .to(cameraAnim, { x: -1.65, y: -0.35, z: dims.camZ, duration: 1.7, ease: "power2.out" });
    } else {
      tl.to(cameraAnim, { x: 0, y: 0, z: dims.camZ, duration: 0.8, ease: "sine.inOut" })
        .to(cameraAnim, { x: 0, y: 3.4 * orbitScale, z: Math.max(radius + 2.1, dims.camZ * 0.9), duration: 1.4, ease: "power2.inOut" })
        .to(cameraAnim, { x: 1.4 * orbitScale, y: 1.4 * orbitScale, z: radius + 1.85, duration: 2.0, ease: "power1.inOut" })
        .to(cameraAnim, { x: 0.4 * orbitScale, y: -0.2 * orbitScale, z: radius + 1.55, duration: 2.6, ease: "power1.inOut" })
        .to(cameraAnim, { x: -3.8 * orbitScale, y: -0.7 * orbitScale, z: dims.camZ, duration: 1.7, ease: "power2.out" });
    }

    tl.to(scrollState, { rot: startRotY + totalSpin, duration: 8.5, ease: "none" }, 0);
    ScrollTrigger.refresh();

    const updateDims = () => {
      const next = getResponsiveDims();
      if (Math.abs(next.w - dims.w) < 2 && Math.abs(next.h - dims.h) < 2) return;
      dims = next;
      renderer.setSize(dims.w, dims.h);
      canvasEl.style.width = "100%";
      canvasEl.style.height = "100%";
      camera.perspective({ fov: dims.fov, aspect: dims.aspect });
      if (!tl.scrollTrigger || tl.scrollTrigger.progress === 0) {
        cameraAnim.z = dims.camZ;
      }
      ScrollTrigger.refresh();
      wake();
    };

    const resizeObserver = new ResizeObserver(updateDims);
    resizeObserver.observe(stageEl);

    function animate() {
      rafId = undefined;
      if (!isActive || !isInView) return;

      const dragDiff = dragTargetRef.current - dragOffsetRef.current;
      const dragSettling = Math.abs(dragDiff) > 1e-4;
      if (dragSettling) {
        dragOffsetRef.current += dragDiff * 0.14;
      } else {
        dragOffsetRef.current = dragTargetRef.current;
      }

      const rotY = scrollState.rot + dragOffsetRef.current;
      cylinderMesh.rotation.y = rotY;

      const camMoved =
        Math.abs(cameraAnim.x - lastCamX) > 1e-4 ||
        Math.abs(cameraAnim.y - lastCamY) > 1e-4 ||
        Math.abs(cameraAnim.z - lastCamZ) > 1e-4;
      lastCamX = cameraAnim.x;
      lastCamY = cameraAnim.y;
      lastCamZ = cameraAnim.z;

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

      let particlesActive = false;
      particles.forEach((p) => {
        const targetOp = rotating ? Math.min(speed * 1.8, 0.22) : 0;
        const curOp = p.program.uniforms.uOpacity.value as number;
        const nextOp = curOp + (targetOp - curOp) * 0.15;
        p.program.uniforms.uOpacity.value = nextOp < 0.002 && targetOp === 0 ? 0 : nextOp;
        if (p.program.uniforms.uOpacity.value > 0) particlesActive = true;

        if (rotating) {
          p.baseAngle += delta * p.speed * 1.5;
          const pos = p.mesh.geometry.attributes.position.data as Float32Array;
          for (let j = 0; j <= PARTICLE_SEGMENTS; j++) {
            const a = p.baseAngle + PARTICLE_ANGLE_SPAN * (j / PARTICLE_SEGMENTS);
            pos[j * 3] = Math.sin(a) * p.radius;
            pos[j * 3 + 1] = p.yPos;
            pos[j * 3 + 2] = Math.cos(a) * p.radius;
          }
          p.mesh.geometry.attributes.position.needsUpdate = true;
        }
      });

      if (needsRender || rotating || dragSettling || camMoved || particlesActive) {
        renderer.render({ scene, camera });
        needsRender = false;
      }

      // Sleep rAF loop completely once motion and fade-outs settle
      if (rotating || dragSettling || camMoved || particlesActive) {
        rafId = requestAnimationFrame(animate);
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView) wake();
      },
      { threshold: 0 }
    );
    observer.observe(canvasEl);
    wake();

    // Coalesce GPU texture uploads so 23 image loads only trigger ~3-4 texImage2D calls
    const flushTexture = () => {
      if (!isActive) return;
      if (uploadTimer !== undefined) return;
      uploadTimer = window.setTimeout(() => {
        uploadTimer = undefined;
        if (!isActive) return;
        textureObj.needsUpdate = true;
        wake();
      }, 64);
    };

    const imageTags: HTMLImageElement[] = [];
    const paintPanel = (idx: number, imgEl: HTMLImageElement) => {
      if (!isActive || !ctx || imgEl.naturalWidth <= 0) return;
      const x0 = Math.floor((idx / numPanels) * atlasW);
      const x1 = Math.floor(((idx + 1) / numPanels) * atlasW);
      drawPlateCover(ctx, imgEl, x0, 0, x1 - x0, atlasH);
      flushTexture();
    };

    const byUrl = new Map<string, HTMLImageElement>();
    panels.forEach((panel, idx) => {
      const src = toAtlasImageUrl(panel.project.image!, dims.isMobile);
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
      dragTargetRef.current = startTarget + (dx / Math.max(220, stageEl.clientWidth)) * Math.PI * 1.4;
      wake();
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };
    stageEl.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });

    return () => {
      isActive = false;
      wakeRef.current = null;
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      if (uploadTimer !== undefined) clearTimeout(uploadTimer);
      observer.disconnect();
      resizeObserver.disconnect();
      stageEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      imageTags.forEach((img) => {
        img.onload = null;
        img.src = "";
      });
      tl.scrollTrigger?.kill();
      tl.kill();
      if (tlRef.current === tl) tlRef.current = null;
      geometry.remove();
      program.remove();
      if (textureObj.texture) gl.deleteTexture(textureObj.texture);
      particles.forEach((p) => {
        p.mesh.geometry.remove();
        p.program.remove();
      });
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
    wakeRef.current?.();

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
      className="relative w-full h-[380svh] sm:h-[440svh] bg-paper"
    >
      <div className="sticky top-[74px] sm:top-[76px] h-[calc(100dvh-74px)] sm:h-[calc(100svh-76px)] w-full flex flex-col justify-between bg-paper overflow-hidden pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-6">
        <div className="flex items-center justify-between pt-1.5 sm:pt-3 meta-label text-muted shrink-0">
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
          className="relative flex-1 min-h-0 w-full cursor-grab active:cursor-grabbing bg-paper touch-pan-y select-none overflow-hidden"
        >
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
        </div>

        <div className="shrink-0 border-t border-hairline pt-2.5 sm:pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-5 bg-paper">
          <div className="flex flex-col gap-0.5 sm:gap-1 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="font-serif text-base min-[380px]:text-lg sm:text-2xl text-terracotta tabular-nums">
                {activeProject.index}
              </span>
              <span className="meta-label text-muted truncate text-[0.625rem] sm:text-[0.6875rem]">
                {activeProject.category}
              </span>
            </div>
            <h2 className="font-serif text-xl min-[380px]:text-2xl sm:text-3xl md:text-4xl text-ink font-normal leading-tight truncate">
              {activeProject.title}
            </h2>
            <p className="body-sm text-body text-xs sm:text-[0.9375rem] line-clamp-1 max-w-[58ch]">
              {activeProject.subtitle || activeProject.description}
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0">
            <div className="inline-flex items-center rounded-pill border border-hairline-strong bg-paper-soft overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => stepToIndex(activeIndex - 1)}
                aria-label="Previous project"
                className="px-3.5 py-2 text-xs font-mono text-ink hover:text-terracotta transition-colors cursor-pointer min-h-[44px] sm:min-h-[40px] flex items-center justify-center"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => stepToIndex(activeIndex + 1)}
                aria-label="Next project"
                className="px-3.5 py-2 text-xs font-mono text-ink hover:text-terracotta border-l border-hairline-strong transition-colors cursor-pointer min-h-[44px] sm:min-h-[40px] flex items-center justify-center"
              >
                →
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/work/${activeProject.slug}`}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-pill bg-ink text-on-ink hover:bg-terracotta text-[0.6875rem] sm:text-xs font-mono font-semibold tracking-wider uppercase transition-colors min-h-[44px] sm:min-h-[40px] whitespace-nowrap"
              >
                <span>CASE STUDY</span>
                <span aria-hidden="true">→</span>
              </Link>

              {(activeProject.links.live || activeProject.links.marketplace || activeProject.links.repo) && (
                <a
                  href={activeProject.links.live || activeProject.links.marketplace || activeProject.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 sm:py-2.5 rounded-pill border border-hairline-strong hover:border-ink bg-paper-soft text-ink text-[0.6875rem] sm:text-xs font-mono uppercase tracking-wider transition-colors min-h-[44px] sm:min-h-[40px] whitespace-nowrap"
                >
                  <span>OPEN</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
