"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CROWN_START, MILK_R, Y_BOTTOM, surfaceY, type MilkParams } from "./params";

export const milkMaterialProps = {
  color: "#ffffff",
  roughness: 0.34,
  metalness: 0,
  clearcoat: 0.4,
  clearcoatRoughness: 0.2,
  sheen: 0.6,
  sheenColor: "#fff6e8",
  emissive: "#fffaf0",
  emissiveIntensity: 0.5,
  envMapIntensity: 1.1,
} as const;

// The milk inside the glass: a body that grows with the level, and a rippling surface.
export default function MilkBody({ p, rings = 22, segs = 72 }: { p: MilkParams; rings?: number; segs?: number }) {
  const body = useRef<THREE.Mesh>(null);
  const surf = useRef<THREE.Mesh>(null);

  const surfaceGeo = useMemo(() => new THREE.RingGeometry(0.0001, MILK_R, segs, rings), [segs, rings]);
  const base = useMemo(() => Float32Array.from(surfaceGeo.attributes.position.array as Float32Array), [surfaceGeo]);
  useEffect(() => () => surfaceGeo.dispose(), [surfaceGeo]);

  useFrame(() => {
    const h = surfaceY(p.level) - Y_BOTTOM;
    const visible = h > 0.002;
    if (body.current) {
      body.current.visible = visible;
      body.current.scale.y = Math.max(h, 0.0001);
      body.current.position.y = Y_BOTTOM + h / 2;
    }
    const s = surf.current;
    if (!s) return;
    s.visible = visible;
    if (!visible) return;
    s.position.y = surfaceY(p.level);

    // ripples: from the pour impact, and a stronger decaying set after the crown
    const t = p.time;
    const tc = Math.max(0, t - CROWN_START);
    const pourAmp = p.pour ? 0.007 * Math.min(1, p.head) * (1 - Math.min(1, p.tail)) : 0;
    const crownAmp = tc > 0.15 ? 0.032 * Math.exp(-(tc - 0.15) * 0.62) : 0;
    const amp = pourAmp + crownAmp;
    const pos = surfaceGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const r = Math.sqrt(x * x + y * y);
      const k = 22;
      const w = 9 + tc * 0.4;
      const env = Math.exp(-r * 1.4);
      let z = amp * Math.cos(k * r - w * t) * (0.4 + env) + 0.011 * Math.pow(r / MILK_R, 7);
      z -= pourAmp * 3.2 * Math.exp(-Math.pow(r / 0.11, 2)); // dimple under the stream
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    surfaceGeo.computeVertexNormals();
  });

  return (
    <group>
      <mesh ref={body} visible={false}>
        <cylinderGeometry args={[MILK_R, MILK_R, 1, 64, 1, true]} />
        <meshPhysicalMaterial {...milkMaterialProps} />
      </mesh>
      <mesh ref={surf} rotation-x={-Math.PI / 2} visible={false} geometry={surfaceGeo}>
        <meshPhysicalMaterial {...milkMaterialProps} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
