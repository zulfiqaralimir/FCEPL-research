"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { STREAM_TOP, surfaceY, type MilkParams } from "./params";
import { milkMaterialProps } from "./MilkBody";

// Continuous stream: a tapered tube whose radius wobbles along its length and flares where it hits the milk.
// `head` is the leading end falling from the top to the surface; `tail` is the trailing end that cuts the pour off.
export default function PourStream({ p, radial = 24, lengthSeg = 40 }: { p: MilkParams; radial?: number; lengthSeg?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.075, 0.05, 1, radial, lengthSeg, true), [radial, lengthSeg]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const sY = surfaceY(p.level);
    const top = STREAM_TOP + (sY - STREAM_TOP) * p.tail;
    const bottom = STREAM_TOP + (sY - STREAM_TOP) * p.head;
    const len = top - bottom;
    m.visible = p.pour && len > 0.01 && p.head > 0.001;
    if (!m.visible) return;

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t = p.time;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const bz = base[i * 3 + 2];
      const u = 0.5 - by; // 0 at the top, 1 at the bottom
      const rBase = Math.sqrt(bx * bx + bz * bz) || 1;
      const ang = Math.atan2(bz, bx);
      const wob = 1 + 0.09 * Math.sin(u * len * 9 - t * 16) + 0.05 * Math.sin(u * len * 23 - t * 29);
      const flare = 1 + 0.9 * Math.pow(Math.max(0, (u - 0.9) / 0.1), 2) * (p.head >= 0.999 ? 1 : 0);
      const lead = p.head < 0.999 && u > 0.9 ? 1 + 0.25 * Math.sin(((u - 0.9) / 0.1) * Math.PI) : 1; // rounded leading drop
      const r = rBase * wob * flare * lead;
      pos.setXYZ(i, Math.cos(ang) * r + 0.006 * Math.sin(u * 9 - t * 7), top - u * len, Math.sin(ang) * r);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  });

  return (
    <mesh ref={mesh} geometry={geo} visible={false} frustumCulled={false}>
      <meshPhysicalMaterial {...milkMaterialProps} side={THREE.DoubleSide} />
    </mesh>
  );
}
