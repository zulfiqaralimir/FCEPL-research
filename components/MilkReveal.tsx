"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Carton3D = dynamic(() => import("./Carton3D"), { ssr: false });

const EMPTY = "/olpers-empty.png"; // the carton with the printed glass removed
const GLASS = "/olpers-glass.png"; // the printed glass of milk, cut out (132 x 289 px of the 282 x 466 source)

const W = 224; // carton width in px (matches the 3D carton)
const H = Math.round((W * 466) / 282); // 370
const K = W / 282;
const GW = Math.round(132 * K); // 105
const GH = Math.round(289 * K); // 230

const TOTAL_MS = 7500; // keep in sync with the 7.5s animations in globals.css
const SPLASH_S = 5.0; // the glass is full and the milk bursts up
const SHOW_PRODUCT_MS = 6700; // 3D carton fades in just before the overlay leaves

// Big splash when the glass overflows. dx sideways, pk peak height, r radius, dur seconds, off start offset.
const drops = [
  { dx: -78, pk: -120, r: 6, dur: 1.15, off: 0.0 },
  { dx: -46, pk: -158, r: 5, dur: 1.25, off: 0.03 },
  { dx: -18, pk: -178, r: 7, dur: 1.3, off: 0.0 },
  { dx: 12, pk: -170, r: 5, dur: 1.25, off: 0.05 },
  { dx: 40, pk: -150, r: 6, dur: 1.2, off: 0.02 },
  { dx: 74, pk: -118, r: 5, dur: 1.1, off: 0.04 },
  { dx: -100, pk: -70, r: 4, dur: 1.0, off: 0.06 },
  { dx: 98, pk: -78, r: 4, dur: 1.0, off: 0.07 },
  { dx: 0, pk: -205, r: 4, dur: 1.4, off: 0.1 },
];
// Small bounces where the stream hits the milk while pouring.
const bounces = [
  { dx: -22, pk: -38, r: 3.5, at: 3.4 }, { dx: 18, pk: -46, r: 3, at: 3.65 }, { dx: -12, pk: -52, r: 3.5, at: 3.95 },
  { dx: 26, pk: -40, r: 3, at: 4.2 }, { dx: -28, pk: -48, r: 3.5, at: 4.45 }, { dx: 10, pk: -56, r: 3, at: 4.7 },
];
const arms = [-64, -38, -14, 10, 34, 60];

/**
 * Sequence, then the interactive 3D carton:
 * 1. The carton, without its printed glass, slides in.
 * 2. An empty glass flies over and fits into its place on the carton.
 * 3. Milk pours into the glass (tapered, wobbling stream, ripples and bouncing droplets) and rises with a wavy surface.
 * 4. The glass overflows: a liquid milk crown bursts out, droplets fly and settle back into the printed crown.
 *    The interactive 3D carton then takes over.
 */
export default function MilkReveal() {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  const [showProduct, setShowProduct] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      setShowProduct(true);
      return;
    }
    setDone(false);
    setShowProduct(false);
    const a = setTimeout(() => setShowProduct(true), SHOW_PRODUCT_MS);
    const b = setTimeout(() => setDone(true), TOTAL_MS);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [run]);

  return (
    <div>
      <div className="relative mx-auto w-full max-w-md">
        <Carton3D hidden={!showProduct} />

        {!done && (
          <div key={run} className="mr-stage pointer-events-none absolute inset-0" aria-hidden>
            {/* 1. carton without its glass, arriving from the right */}
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: -W / 2, marginTop: -H / 2, perspective: "900px" }}>
              <div className="mr-carton">
                <Image src={EMPTY} alt="" width={282} height={466} priority className="drop-shadow-[0_24px_30px_rgba(0,0,0,.5)]" style={{ width: W, height: H }} />
              </div>
            </div>

            {/* 3. milk stream pouring into the glass in place: tapered, wobbling, with impact ripple */}
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: -25.5, marginTop: -275 }}>
              <div className="mr-stream">
                <div className="mr-stream-body" />
              </div>
            </div>
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: -47.5, marginTop: -110 }}>
              <div className="mr-ripple" />
            </div>

            {/* 2 and 3. the glass: empty, flies onto the carton, then fills with milk */}
            <div className="absolute left-1/2 top-1/2" style={{ width: GW, height: GH, marginLeft: -GW / 2, marginTop: -GH / 2 }}>
              <div className="mr-glass relative h-full w-full">
                {/* empty glass */}
                <Image
                  src={GLASS}
                  alt=""
                  width={132}
                  height={289}
                  priority
                  className="absolute inset-0 h-full w-full"
                  style={{ filter: "grayscale(1) brightness(.85) drop-shadow(0 0 2px rgba(255,255,255,.95))", opacity: 0.34 }}
                />
                {/* milk rising inside it, with a wavy surface */}
                <div
                  className="absolute inset-0"
                  style={{ WebkitMaskImage: `url(${GLASS})`, maskImage: `url(${GLASS})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}
                >
                  <Image src={GLASS} alt="" width={132} height={289} priority className="mr-milk absolute inset-0 h-full w-full" />
                  <div className="mr-surface">
                    <svg className="mr-surface-wave" viewBox="0 0 400 16" preserveAspectRatio="none">
                      <path d="M0 8 Q25 0 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8 V16 H0 Z" fill="#ffffff" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. splash: milk crown, spurt and droplets merged like liquid */}
            <svg
              className="absolute left-1/2 top-1/2"
              width="240"
              height="290"
              viewBox="0 0 240 290"
              style={{ marginLeft: -137.5, marginTop: -343, overflow: "visible" }}
            >
              <defs>
                <linearGradient id="milkgrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="1" stopColor="#cfdcf0" />
                </linearGradient>
                <filter id="goo" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b" />
                  <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
                </filter>
              </defs>
              <g filter="url(#goo)" fill="url(#milkgrad)">
                <ellipse cx="120" cy="192" rx="30" ry="6" className="mr-lip" />
                <ellipse cx="120" cy="184" rx="9" ry="26" className="mr-spurt" />
                {arms.map((a) => (
                  <g key={a} transform={`rotate(${a} 120 192)`}>
                    <g className="mr-arm">
                      <ellipse cx="120" cy="172" rx="3.4" ry="22" />
                      <circle cx="120" cy="148" r="5.5" />
                    </g>
                  </g>
                ))}
                {drops.map((d, i) => (
                  <g
                    key={`d${i}`}
                    className="mr-dx"
                    style={{ ["--dx" as string]: `${d.dx}px`, animationDuration: `${d.dur}s`, animationDelay: `${SPLASH_S + d.off}s` }}
                  >
                    <circle
                      cx="120"
                      cy="186"
                      r={d.r}
                      className="mr-dy"
                      style={{ ["--pk" as string]: `${d.pk}px`, animationDuration: `${d.dur}s`, animationDelay: `${SPLASH_S + d.off}s` }}
                    />
                  </g>
                ))}
                {bounces.map((d, i) => (
                  <g
                    key={`b${i}`}
                    className="mr-dx"
                    style={{ ["--dx" as string]: `${d.dx}px`, animationDuration: ".7s", animationDelay: `${d.at}s` }}
                  >
                    <circle
                      cx="120"
                      cy="240"
                      r={d.r}
                      className="mr-dy"
                      style={{ ["--pk" as string]: `${d.pk}px`, animationDuration: ".7s", animationDelay: `${d.at}s` }}
                    />
                  </g>
                ))}
              </g>
            </svg>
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
