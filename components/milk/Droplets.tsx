"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CROWN_DURATION, CROWN_START, MILK_R, PEAKS, seeded, surfaceY, tipPosition, type MilkParams } from "./params";
import { milkMaterialProps } from "./MilkBody";

const G = 6.5; // gravity in scene units per second squared

type Drop = {
  peak: number;
  spawn: number; // seconds after the crown starts
  r: number;
  vx: number;
  vy: number;
  vz: number;
  p0: [number, number, number];
};

// Droplets shed from the peak tips. Positions are analytic (p0 + v t - g t^2 / 2), so pausing, scrubbing and
// replaying the timeline always gives the same, physically plausible arcs. One InstancedMesh draws them all.
export default function Droplets({ p, count = 72 }: { p: MilkParams; count?: number }) {
  const inst = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const drops = useMemo<Drop[]>(() => {
    const rnd = seeded(21);
    return Array.from({ length: count }, (_, i) => {
      const peak = i % PEAKS.length;
      const pk = PEAKS[peak];
      const spawn = 0.28 + rnd() * 0.95;
      const out = -0.7 + rnd() * 1.25; // some thrown outward, many fall back inside the glass
      const tang = (rnd() - 0.5) * 0.7;
      const c = Math.cos(pk.angle);
      const s = Math.sin(pk.angle);
      return {
        peak,
        spawn,
        r: 0.016 + Math.pow(rnd(), 1.8) * 0.045,
        vx: c * out - s * tang,
        vz: s * out + c * tang,
        vy: 1.2 + rnd() * 1.9,
        p0: tipPosition(peak, spawn / CROWN_DURATION),
      };
    });
  }, [count]);

  const geo = useMemo(() => new THREE.SphereGeometry(1, 14, 12), []);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    const m = inst.current;
    if (!m) return;
    const tc = p.time - CROWN_START;
    const show = p.particles && tc > -0.3 && tc < 6;
    m.visible = show;
    if (!show) return;
    const floor = surfaceY(1) - 0.04;
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const t = tc - d.spawn;
      let x = 0;
      let y = 0;
      let z = 0;
      let s = 0;
      if (t >= 0) {
        x = d.p0[0] + d.vx * t;
        z = d.p0[2] + d.vz * t;
        y = d.p0[1] + d.vy * t - 0.5 * G * t * t;
        const rad = Math.hypot(x, z);
        const landed = (rad < MILK_R && y < floor) || y < 0.03;
        s = landed ? 0 : d.r;
        // stretch a little along the fall direction like a real drop
        const vyNow = d.vy - G * t;
        dummy.position.set(x, y, z);
        dummy.scale.set(s, s * (1 + Math.min(0.5, Math.abs(vyNow) * 0.07)), s);
      } else if (t > -0.22) {
        // a bulb swelling at the tip before it breaks away
        const tip = tipPosition(d.peak, Math.max(0, (d.spawn + t) / CROWN_DURATION));
        dummy.position.set(tip[0], tip[1], tip[2]);
        s = d.r * (1 + t / 0.22);
        dummy.scale.set(s, s, s);
      } else {
        dummy.scale.set(0, 0, 0);
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={inst} args={[geo, undefined, count]} frustumCulled={false} visible={false}>
      <meshPhysicalMaterial {...milkMaterialProps} />
    </instancedMesh>
  );
}
