"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CROWN, heightFactor, profileAt, spreadFactor, surfaceY, type MilkParams } from "./params";
import { milkMaterialProps } from "./MilkBody";

// Procedural crown: a thin liquid sheet raised around the brim. Its height follows an irregular profile
// with 9 pointed peaks of different heights and widths; the sheet curves outward as it rises (like the packaging
// illustration) and the thickness tapers to nothing at the tips. Two grids (outer / inner skin) are joined at the
// top edge so the sheet reads as a body of liquid, not paper. Rebuilt each frame from the crown life `p.crown`.
export default function CrownSplash({ p, segments = 180, rowsV = 22 }: { p: MilkParams; segments?: number; rowsV?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const last = useRef(-1);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const cols = segments + 1;
    const rows = rowsV + 1;
    const count = cols * rows * 2;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const idx: number[] = [];
    for (let layer = 0; layer < 2; layer++) {
      const off = layer * cols * rows;
      for (let k = 0; k < rowsV; k++) {
        for (let j = 0; j < segments; j++) {
          const a = off + k * cols + j;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          if (layer === 0) idx.push(a, c, b, b, c, d);
          else idx.push(a, b, c, b, d, c);
        }
      }
    }
    g.setIndex(idx);
    return g;
  }, [segments, rowsV]);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const c = p.crown;
    const on = c > 0.001 && c < 0.995;
    m.visible = on;
    if (!on || Math.abs(c - last.current) < 1e-5) return;
    last.current = c;

    const cols = segments + 1;
    const rows = rowsV + 1;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const hf = heightFactor(c);
    const sp = spreadFactor(c);
    const yBase = surfaceY(1) - 0.02;
    const tmp = new Float32Array(cols);
    for (let j = 0; j < cols; j++) {
      const th = (j / segments) * Math.PI * 2;
      tmp[j] = profileAt(th) * CROWN.hMax * hf;
    }
    for (let k = 0; k < rows; k++) {
      const v = k / rowsV;
      for (let j = 0; j < cols; j++) {
        const th = (j / segments) * Math.PI * 2;
        const H = tmp[j];
        const y = yBase + v * H;
        const ragged = 1 + 0.035 * Math.sin(th * 13 + v * 5) * v; // irregular, not mathematically smooth
        const r = (CROWN.r0 + sp * 0.06 + Math.pow(v, 1.6) * H * 0.7) * ragged;
        const th0 = CROWN.thick * Math.pow(1 - v, 0.7) * (0.45 + 0.55 * Math.min(1, H * 2.5));
        const cs = Math.cos(th);
        const sn = Math.sin(th);
        const o = (k * cols + j) * 3;
        const ro = r + th0 / 2;
        const ri = Math.max(0.01, r - th0 / 2);
        pos.setXYZ(k * cols + j, cs * ro, y, sn * ro);
        pos.setXYZ(cols * rows + k * cols + j, cs * ri, y, sn * ri);
        void o;
      }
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
