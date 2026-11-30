"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import MilkScene from "./MilkScene";
import { makeParams, STAGES, TOTAL } from "./params";
import { useMilkTimeline } from "./useMilkTimeline";

const SPEEDS = [0.5, 1, 2];

function Btn({ on, children, ...rest }: { on?: boolean; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition ${
        on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

export default function MilkInMotion() {
  const p = useMemo(makeParams, []);
  const tl = useMilkTimeline(p);
  const [mobile, setMobile] = useState(false);
  const [pour, setPour] = useState(true);
  const [particles, setParticles] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const set = () => setMobile(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  return (
    <div className="bg-[#f6f5f1] text-slate-900">
      <div className="mx-auto max-w-5xl px-6 pb-16 pt-12">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-center">
          <h1 className="text-xs font-semibold uppercase tracking-[0.5em] text-slate-500">Milk in Motion</h1>
          <p className="mt-3 font-[family-name:var(--font-display)] text-3xl tracking-tight text-slate-900 md:text-5xl">
            From a gentle pour to a spectacular liquid crown.
          </p>
        </motion.div>

        {/* 3D stage */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className="relative mx-auto mt-6 h-[62vh] min-h-[420px] w-full max-w-3xl overflow-hidden rounded-3xl"
        >
          <MilkScene p={p} mobile={mobile} />
          <div className="pointer-events-none absolute left-0 right-0 top-4 flex justify-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={tl.stage}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25 }}
                className="rounded-full bg-white/80 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-slate-600 shadow-sm backdrop-blur"
              >
                {STAGES[tl.stage].label}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* timeline */}
        <div className="mx-auto mt-6 max-w-3xl">
          <div className="relative h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div ref={tl.bar} className="absolute inset-0 origin-left scale-x-0 bg-slate-900" />
          </div>
          <div className="relative mt-3 hidden h-8 text-[11px] uppercase tracking-wider text-slate-400 md:block">
            {STAGES.map((s, i) => (
              <button
                key={s.label}
                type="button"
                onClick={() => tl.seek(s.from + 0.01)}
                className={`absolute -translate-x-0 whitespace-nowrap transition ${i === tl.stage ? "font-semibold text-slate-900" : "hover:text-slate-700"}`}
                style={{ left: `${(s.from / TOTAL) * 100}%` }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* controls */}
        <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-3">
          {tl.playing ? <Btn onClick={tl.pause}>Pause Animation</Btn> : <Btn onClick={tl.play}>Play Animation</Btn>}
          <Btn onClick={tl.replay}>Replay</Btn>
          <span className="mx-1 hidden h-5 w-px bg-slate-300 md:block" />
          <span className="text-xs uppercase tracking-[0.14em] text-slate-500">Speed</span>
          {SPEEDS.map((s) => (
            <Btn key={s} on={tl.speed === s} onClick={() => tl.setSpeed(s)}>
              {s}x
            </Btn>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-slate-300 md:block" />
          <Btn
            on={pour}
            onClick={() => {
              p.pour = !pour;
              setPour(!pour);
            }}
          >
            Milk Pouring: {pour ? "On" : "Off"}
          </Btn>
          <Btn
            on={particles}
            onClick={() => {
              p.particles = !particles;
              setParticles(!particles);
            }}
          >
            Splash Particles: {particles ? "On" : "Off"}
          </Btn>
        </div>
      </div>
    </div>
  );
}
