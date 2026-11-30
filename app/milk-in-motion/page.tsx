"use client";

import dynamic from "next/dynamic";

// The scene needs WebGL and the browser, so it is loaded on the client only.
const MilkInMotion = dynamic(() => import("@/components/milk/MilkInMotion"), {
  ssr: false,
  loading: () => <div className="grid h-[70vh] place-items-center bg-[#f6f5f1] text-sm uppercase tracking-[0.3em] text-slate-400">Loading</div>,
});

export default function MilkInMotionPage() {
  return <MilkInMotion />;
}
