import React from "react";

interface PlateFrameProps {
  children: React.ReactNode;
  caption?: string;
  className?: string;
  roundedClassName?: string;
  aspectRatio?: string;
}

export function PlateFrame({
  children,
  caption,
  className = "",
  roundedClassName = "",
  aspectRatio,
}: PlateFrameProps) {
  return (
    <figure className={`w-full flex flex-col gap-3 min-w-0 ${className}`}>
      <div
        className={`w-full overflow-hidden relative ${roundedClassName}`}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        <div className="relative w-full h-full overflow-hidden">
          {children}
        </div>
      </div>
      {caption && (
        <figcaption className="w-full meta-label text-muted text-[0.6875rem] tracking-[0.16em] leading-normal break-words sm:break-normal">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
