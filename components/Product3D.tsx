"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";

type Props = { src: string; alt: string; width: number; height: number; hidden?: boolean };

// A "studio render" style product shot: perspective tilt that follows the pointer, a floating idle
// turntable sway, a moving specular glare, a spinning light disc, soft ground shadow and reflection.
export default function Product3D({ src, alt, width, height, hidden = false }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [p, setP] = useState<{ x: number; y: number } | null>(null);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setP({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };

  const tilt = p ? { transform: `rotateY(${p.x * 38}deg) rotateX(${-p.y * 26}deg)`, transition: "transform .12s ease-out" } : undefined;
  const glare = p
    ? { background: `radial-gradient(circle at ${(p.x + 0.5) * 100}% ${(p.y + 0.5) * 100}%, rgba(255,255,255,.75), rgba(255,255,255,0) 55%)` }
    : { background: "linear-gradient(115deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%)", backgroundSize: "250% 100%" };
  const maskStyle = { WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" } as const;

  return (
    <div
      ref={stage}
      onPointerMove={move}
      onPointerLeave={() => setP(null)}
      className="relative mx-auto flex h-[34rem] w-full max-w-md select-none items-center justify-center"
      style={{ perspective: "1100px" }}
    >
      {/* glow behind */}
      <div className="absolute h-72 w-72 rounded-full bg-emerald-400/25 blur-3xl" />
      <div className="absolute h-56 w-56 translate-x-16 translate-y-10 rounded-full bg-rose-500/25 blur-3xl" />

      {/* turntable disc */}
      <div className="p3d-disc absolute bottom-10 h-24 w-80 rounded-[50%]" />
      {/* ground shadow */}
      <div className="p3d-shadow absolute bottom-12 h-6 w-48 rounded-[50%] bg-black/70 blur-xl" />

      {/* floating product */}
      <div className="p3d-float relative" style={{ transformStyle: "preserve-3d", opacity: hidden ? 0 : 1, transition: "opacity .5s ease" }}>
        <div className={p ? "" : "p3d-sway"} style={{ transformStyle: "preserve-3d", ...tilt }}>
          <div className="relative" style={{ WebkitBoxReflect: "below 4px linear-gradient(transparent 62%, rgba(255,255,255,.22))" } as React.CSSProperties}>
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              priority
              draggable={false}
              className="h-auto w-56 drop-shadow-[0_30px_40px_rgba(0,0,0,.55)]"
            />
            <div className={`pointer-events-none absolute inset-0 mix-blend-soft-light ${p ? "" : "p3d-glare"}`} style={{ ...maskStyle, ...glare }} />
          </div>
        </div>
      </div>
    </div>
  );
}
