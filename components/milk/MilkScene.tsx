"use client";

import { Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import Glass from "./Glass";
import MilkBody from "./MilkBody";
import PourStream from "./PourStream";
import CrownSplash from "./CrownSplash";
import Droplets from "./Droplets";
import type { MilkParams } from "./params";

const BG = "#f6f5f1";

// Slow push-in during the crown, plus a little parallax from the pointer. Keeps glass and splash in frame.
function Rig({ p }: { p: MilkParams }) {
  const { camera } = useThree();
  const look = new THREE.Vector3();
  useFrame((state) => {
    const z = 7.4 - p.cam * 0.7;
    camera.position.x += (state.pointer.x * 0.5 - camera.position.x) * 0.04;
    camera.position.y += (2.2 + state.pointer.y * 0.25 + p.cam * 0.2 - camera.position.y) * 0.04;
    camera.position.z += (z - camera.position.z) * 0.08;
    camera.lookAt(look.set(0, 1.5 + p.cam * 0.25, 0));
  });
  return null;
}

export default function MilkScene({ p, mobile }: { p: MilkParams; mobile: boolean }) {
  return (
    <Canvas
      flat
      dpr={[1, mobile ? 1.5 : 2]}
      camera={{ position: [0, 2.2, 7.4], fov: 28 }}
      gl={{ antialias: true }}
      style={{ touchAction: "pan-y" }}
    >
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 6, 5]} intensity={1.2} />
      <Suspense fallback={null}>
        {/* studio softboxes: bright panels for highlights, dark strips for glass edge contrast */}
        <Environment resolution={mobile ? 128 : 256}>
          <group rotation={[-Math.PI / 2, 0, 0]}>
            <Lightformer form="rect" intensity={3.2} position={[0, 6, -2]} scale={[12, 6, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={2.4} position={[-6, 1.5, 1]} rotation-y={Math.PI / 2} scale={[7, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={2.4} position={[6, 1.5, 1]} rotation-y={-Math.PI / 2} scale={[7, 3, 1]} color="#fff8ee" />
            <Lightformer form="rect" intensity={1.6} position={[0, 2, 7]} scale={[9, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={-2} position={[-3.2, 1, 4]} rotation-y={Math.PI / 3} scale={[0.6, 6, 1]} color="#000000" />
            <Lightformer form="rect" intensity={-2} position={[3.2, 1, 4]} rotation-y={-Math.PI / 3} scale={[0.6, 6, 1]} color="#000000" />
          </group>
        </Environment>
        <Glass segments={mobile ? 64 : 96} />
        <MilkBody p={p} rings={mobile ? 14 : 22} segs={mobile ? 48 : 72} />
        <PourStream p={p} radial={mobile ? 16 : 24} lengthSeg={mobile ? 24 : 40} />
        <CrownSplash p={p} segments={mobile ? 110 : 180} rowsV={mobile ? 14 : 22} />
        <Droplets p={p} count={mobile ? 40 : 72} />
      </Suspense>
      <ContactShadows position={[0, 0.001, 0]} opacity={0.4} scale={7} blur={2.6} far={2} color="#55524c" />
      <Rig p={p} />
    </Canvas>
  );
}
