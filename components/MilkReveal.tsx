"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Product3D from "./Product3D";

const SRC = "/olpers-250ml.png"; // the finished carton
const EMPTY = "/olpers-empty.png"; // same carton with the printed glass removed
const GLASS = "/olpers-glass.png"; // the printed glass of milk, cut out (132 x 289 px of the 282 x 466 source)

const W = 224; // carton width in px (matches w-56 in Product3D)
const H = Math.round((W * 466) / 282); // 370
const K = W / 282;
const GW = Math.round(132 * K); // 105
const GH = Math.round(289 * K); // 230

const TOTAL_MS = 6000; // keep in sync with the 6s animations in globals.css
const SHOW_PRODUCT_MS = 5650; // interactive carton fades in just before the overlay leaves

const drops = [
  { dx: -95, dy: -70 }, { dx: -60, dy: -125 }, { dx: -25, dy: -150 }, { dx: 15, dy: -160 },
  { dx: 55, dy: -135 }, { dx: 90, dy: -85 }, { dx: -120, dy: -20 }, { dx: 110, dy: -30 },
];

/**
 * Sequence, then the interactive 3D carton:
 * 1. A glass appears on its own.
 * 2. Milk pours into the glass and fills it.
 * 3. The carton, without its printed glass, slides in.
 * 4. The glass lifts, flies over and settles into its place on the carton, with a splash of droplets,
 *    giving the original pack. The interactive 3D shot then takes over.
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
        <Product3D src={SRC} alt="Olper's Full Cream Milk 250 ml pack" width={282} height={466} hidden={!showProduct} />

        {!done && (
          <div key={run} className="mr-stage pointer-events-none absolute inset-0" aria-hidden>
            {/* 3. carton without its glass, arriving from the right */}
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: -W / 2, marginTop: -H / 2, perspective: "900px" }}>
              <div className="mr-carton">
                <Image src={EMPTY} alt="" width={282} height={466} priority className="drop-shadow-[0_24px_30px_rgba(0,0,0,.5)]" style={{ width: W, height: H }} />
              </div>
            </div>

            {/* 2. milk stream pouring into the glass */}
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: -155, marginTop: -265 }}>
              <div className="mr-stream" />
            </div>

            {/* 1 and 4. the glass: appears, fills with milk, flies onto the carton */}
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
                  style={{ filter: "grayscale(1) brightness(.7) drop-shadow(0 0 2px rgba(255,255,255,.9))", opacity: 0.3 }}
                />
                {/* milk rising inside it */}
                <Image src={GLASS} alt="" width={132} height={289} priority className="mr-milk absolute inset-0 h-full w-full" />
              </div>
            </div>

            {/* splash as the glass lands */}
            <div className="absolute left-1/2 top-1/2" style={{ marginLeft: -17, marginTop: -152 }}>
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
