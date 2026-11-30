"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { GLASS } from "./params";

// Transparent drinking glass: a lathe of a closed wall profile (thick base, rounded rim) with a
// physically based transmission material.
function profile() {
  const { R, wall, base, H } = GLASS;
  const rr = 0.035;
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(R - rr, 0)];
  for (let a = 1; a <= 5; a++) {
    const ang = (a / 5) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R - rr + Math.sin(ang) * rr, rr - Math.cos(ang) * rr));
  }
  pts.push(new THREE.Vector2(R, H - 0.025));
  pts.push(new THREE.Vector2(R - wall * 0.2, H - 0.004));
  pts.push(new THREE.Vector2(R - wall * 0.5, H));
  pts.push(new THREE.Vector2(R - wall * 0.8, H - 0.004));
  pts.push(new THREE.Vector2(R - wall, H - 0.025));
  pts.push(new THREE.Vector2(R - wall, base + 0.05));
  pts.push(new THREE.Vector2(R - wall - 0.04, base + 0.012));
  pts.push(new THREE.Vector2(R - wall - 0.09, base));
  pts.push(new THREE.Vector2(0, base));
  return pts;
}

export default function Glass({ segments = 96 }: { segments?: number }) {
  const geometry = useMemo(() => new THREE.LatheGeometry(profile(), segments), [segments]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} renderOrder={2}>
      <meshPhysicalMaterial
        color="#ffffff"
        transmission={1}
        thickness={0.35}
        ior={1.5}
        roughness={0.02}
        metalness={0}
        clearcoat={1}
        clearcoatRoughness={0.02}
        envMapIntensity={1.6}
        attenuationColor="#e6f2f0"
        attenuationDistance={4}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
