"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Product3D from "./Product3D";

const SRC = "/olpers-250ml.png";
const W = 224; // carton width in px (matches w-56 in Product3D)
const H = Math.round((W * 466) / 282); // 370
const TOTAL_MS = 5600; // keep in sync with --mr-total in globals.css

const maskStyle = {
  WebkitMaskImage: `url(${SRC})`,
  maskImage: `url(${SRC})`,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
} as const;

const drops = [
  { dx: -120, dy: -60 }, { dx: -80, dy: -130 }, { dx: -30, dy: -170 }, { dx: 30, dy: -170 },
  { dx: 80, dy: -130 }, { dx: 120, dy: -60 }, { dx: -150, dy: 10 }, { dx: 150, dy: 10 },
];

/**
 * Intro sequence, then the interactive 3D carton:
 * 1. A carton slides in from the left side with a 3D turn.
 * 2. A glass of milk rises out of it and tips over the centre.
 * 3. The milk pours into a carton-shaped mould and fills it up.
 * 4. The real carton appears with a splash, and the interactive 3D shot takes over.
 */
export default function MilkReveal() {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }
    setDone(false);
    const t = setTimeout(() => setDone(true), TOTAL_MS);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <div>
      <div className="relative mx-auto w-full max-w-md">
        <Product3D src={SRC} alt="Olper's Full Cream Milk 250 ml pack" width={282} height={466} hidden={!done} />

        {!done && (
          <div key={run} className="pointer-events-none absolute inset-0" aria-hidden>
            {/* 1. carton arriving from the side */}
            <div className="absolute left-1/2 top-1/2 -ml-28 -mt-[185px]" style={{ perspective: "900px" }}>
              <div className="mr-carton-a">
                <Image src={SRC} alt="" width={282} height={466} priority className="drop-shadow-[0_24px_30px_rgba(0,0,0,.5)]" style={{ width: W, height: H }} />
              </div>
            </div>

            {/* 2. glass of milk rising out and tipping */}
            <div className="absolute left-1/2 top-1/2 -ml-8 -mt-11">
              <div className="mr-glass">
                <svg width="64" height="88" viewBox="0 0 64 88">
                  <defs>
                    <linearGradient id="milkg" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#dbe7f5" />
                      <stop offset="0.45" stopColor="#ffffff" />
                      <stop offset="1" stopColor="#cfdcee" />
                    </linearGradient>
                  </defs>
                  <path d="M5 6 H59 L52.5 83 Q52 88 47 88 H17 Q12 88 11.5 83 Z" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.8)" strokeWidth="2" />
                  <path d="M8 16 H56 L51 82 Q50.6 85 47 85 H17 Q13.4 85 13 82 Z" fill="url(#milkg)" />
                  <ellipse cx="32" cy="16" rx="24" ry="4" fill="#fff" />
                  <path d="M12 22 L16 78" stroke="rgba(255,255,255,.9)" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* 3a. milk stream */}
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: 8, marginTop: -232 }}>
              <div className="mr-stream" />
            </div>

            {/* 3b. carton-shaped mould filling with milk */}
            <div className="mr-mould absolute left-1/2 top-1/2 -ml-28 -mt-[185px]" style={{ width: W, height: H, ...maskStyle }}>
              <div className="mr-liquid">
                <svg className="mr-wave" viewBox="0 0 480 24" preserveAspectRatio="none">
                  <path d="M0 12 Q30 0 60 12 T120 12 T180 12 T240 12 T300 12 T360 12 T420 12 T480 12 V24 H0 Z" fill="#fff" />
                </svg>
              </div>
              {/* soft shading so the milk-white mould still reads as a carton */}
              <Image
                src={SRC}
                alt=""
                width={282}
                height={466}
                className="mr-shade absolute inset-0"
                style={{ width: W, height: H, filter: "grayscale(1) brightness(2.2) contrast(.5)", mixBlendMode: "multiply" }}
              />
            </div>

            {/* 4. real carton with splash */}
            <div className="mr-final absolute left-1/2 top-1/2 -ml-28 -mt-[185px]">
              <Image src={SRC} alt="" width={282} height={466} priority style={{ width: W, height: H }} />
            </div>
            <div className="absolute left-1/2 top-1/2" style={{ marginTop: -185 }}>
              <div className="mr-ring" />
              {drops.map((d, i) => (
                <span key={i} className="mr-drop" style={{ ["--dx" as string]: `${d.dx}px`, ["--dy" as string]: `${d.dy}px` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-2 text-center">
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="rounded-full border border-white/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-slate-300 transition hover:border-emerald-400/60 hover:text-white"
        >
          ↻ Replay
        </button>
      </div>
    </div>
  );
}
