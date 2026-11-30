"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CROWN_DURATION, CROWN_START, STAGES, TOTAL, stageAt, type MilkParams } from "./params";

// One GSAP master timeline drives every animated value in `p`. The 3D components read `p` each frame, so the
// timeline can be paused, sped up (timeScale), scrubbed or replayed with no React re-render per frame.
export function useMilkTimeline(p: MilkParams) {
  const tl = useRef<gsap.core.Timeline | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeedState] = useState(1);
  const stageRef = useRef(0);

  useEffect(() => {
    const t = gsap.timeline({
      onUpdate: () => {
        const time = t.time();
        p.time = time;
        if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, time / TOTAL)})`;
        const s = stageAt(time);
        if (s !== stageRef.current) {
          stageRef.current = s;
          setStage(s);
        }
      },
      onComplete: () => {
        t.restart(); // smooth replay: the drain at the end has already emptied the glass
      },
    });

    t.to(p, { head: 1, duration: 1.2, ease: "power2.in" }, 2) // 2-3.2 s: stream falls
      .to(p, { level: 0.16, duration: 2, ease: "none" }, 3) // 3-5 s: milk starts to collect
      .to(p, { level: 0.8, duration: 3, ease: "none" }, 5) // 5-8 s: level rises
      .to(p, { level: 1, duration: 1, ease: "power1.out" }, 8) // 8-9 s: approaches the brim
      .to(p, { cam: 1, duration: 1.6, ease: "power2.inOut" }, 8.4)
      .to(p, { crown: 1, duration: CROWN_DURATION, ease: "none" }, CROWN_START) // 9 s: crown splash
      .to(p, { tail: 1, duration: 0.7, ease: "power2.in" }, 9.5) // stream cuts off
      .to(p, { cam: 0, duration: 2, ease: "power2.inOut" }, 12.2)
      .to(p, { level: 0, duration: 1.6, ease: "power2.inOut" }, 17) // drain, then loop
      .to({}, { duration: 0.01 }, TOTAL - 0.01);

    tl.current = t;
    (window as unknown as { __milkTL?: gsap.core.Timeline }).__milkTL = t;
    return () => {
      t.kill();
      tl.current = null;
    };
  }, [p]);

  const play = useCallback(() => {
    tl.current?.play();
    setPlaying(true);
  }, []);
  const pause = useCallback(() => {
    tl.current?.pause();
    setPlaying(false);
  }, []);
  const replay = useCallback(() => {
    tl.current?.restart();
    setPlaying(true);
  }, []);
  const setSpeed = useCallback((s: number) => {
    tl.current?.timeScale(s);
    setSpeedState(s);
  }, []);
  const seek = useCallback((time: number) => {
    tl.current?.pause().time(time);
    setPlaying(false);
  }, []);

  return { bar, stage, stages: STAGES, playing, speed, play, pause, replay, setSpeed, seek };
}
