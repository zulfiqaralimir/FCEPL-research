"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";

// Real 3D model of the 250 ml carton: flat front and side artwork (unwarped from the product photo)
// wrapped on a rounded box, lit like a studio render with soft reflections and a contact shadow.
const WIDTH = 1; // front face
const HEIGHT = 576 / 336; // 1.714
const DEPTH = 196 / 336; // 0.583

function Carton() {
  const group = useRef<THREE.Group>(null);
  const [front, side] = useLoader(THREE.TextureLoader, ["/olpers-front.png", "/olpers-side.png"]);

  const geometry = useMemo(() => new RoundedBoxGeometry(WIDTH, HEIGHT, DEPTH, 5, 0.035), []);
  const materials = useMemo(() => {
    for (const t of [front, side]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
    const printed = (map: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({ map, roughness: 0.38, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    const red = new THREE.MeshPhysicalMaterial({ color: "#8f1a1e", roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z
    return [printed(side), printed(side), red, red, printed(front), printed(front)];
  }, [front, side]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    // slow turntable sway, plus a lean towards the pointer
    const targetY = Math.sin(t * 0.7) * 0.85 + state.pointer.x * 0.6;
    const targetX = -state.pointer.y * 0.25;
    g.rotation.y += (targetY - g.rotation.y) * Math.min(1, dt * 4);
    g.rotation.x += (targetX - g.rotation.x) * Math.min(1, dt * 4);
    g.position.y = Math.sin(t * 1.2) * 0.04;
  });

  return (
    <group ref={group} scale={1.25}>
      <mesh geometry={geometry} material={materials} castShadow />
    </group>
  );
}

export default function Carton3D({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="relative mx-auto h-[34rem] w-full max-w-md select-none">
      {/* glow behind */}
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/25 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-y-[40%] translate-x-4 rounded-full bg-rose-500/25 blur-3xl" />
      {/* turntable disc */}
      <div className="p3d-disc absolute bottom-10 left-1/2 h-24 w-80 -translate-x-1/2 rounded-[50%]" />

      <div className="absolute inset-0" style={{ opacity: hidden ? 0 : 1, transition: "opacity .6s ease" }}>
        <Canvas flat dpr={[1, 2]} camera={{ position: [0, 0.1, 5.4], fov: 30 }} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 4, 4]} intensity={1.6} />
          <directionalLight position={[-4, 2, -2]} intensity={0.8} color="#7dd3fc" />
          <Suspense fallback={null}>
            <Carton />
            <Environment resolution={256}>
              <group rotation={[-Math.PI / 2, 0, 0]}>
                <Lightformer form="rect" intensity={2} position={[0, 5, -3]} scale={[10, 6, 1]} />
                <Lightformer form="rect" intensity={1.2} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
                <Lightformer form="rect" intensity={1.2} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
                <Lightformer form="ring" color="#34ffb0" intensity={1.5} position={[0, 3, 5]} scale={4} />
              </group>
            </Environment>
          </Suspense>
          <ContactShadows position={[0, -1.12, 0]} opacity={0.65} scale={4.5} blur={2.6} far={1.8} />
        </Canvas>
      </div>
    </div>
  );
}
