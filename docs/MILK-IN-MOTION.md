# Milk in Motion (3D pour and crown splash)

Route: `/milk-in-motion`. A real-time 3D scene: milk pours into a transparent glass, the level rises, and at the brim
a crown-shaped liquid splash erupts, throws droplets, falls back and settles.

## Run it

```bash
npm install
npm run dev        # open http://localhost:3000/milk-in-motion
npm run build      # production build and type check
```

This lives inside the existing Next.js 16 site (React 19, TypeScript, three.js, React Three Fiber, drei). It was not
made a separate Vite app so it reuses the site's setup. The components are plain React and can move to a Vite
project unchanged (only `app/milk-in-motion/page.tsx` is Next-specific).

Extra packages for this page: `gsap`, `framer-motion` (plus `three`, `@react-three/fiber`, `@react-three/drei`).

## How it is built

| File | What it does |
|---|---|
| `components/milk/params.ts` | Constants, the shared mutable `MilkParams`, stage list, and the crown maths (peak profile, rise and collapse curves, tip positions). |
| `components/milk/useMilkTimeline.ts` | One GSAP master timeline writes `level`, `head`, `tail`, `crown`, `cam` into `MilkParams`. Gives play, pause, replay, speed (`timeScale`), scrubbing and an automatic loop. |
| `components/milk/Glass.tsx` | Glass from a lathe of a closed wall profile (thick base, rounded rim), `MeshPhysicalMaterial` with transmission, IOR 1.5, clearcoat. |
| `components/milk/MilkBody.tsx` | Milk volume that grows with the level, plus a ring-grid surface displaced every frame: pour ripples, a dimple under the stream, decaying waves after the splash. |
| `components/milk/PourStream.tsx` | Tapered tube; radius wobbles along its length, flares at the impact, rounded leading drop. `head` and `tail` start and cut off the pour. |
| `components/milk/CrownSplash.tsx` | Procedural liquid sheet around the brim. 9 pointed peaks with random heights and widths, curving outward, tapering to nothing at the tips, outer and inner skins joined so it has thickness. Rebuilt from the crown life value each frame. |
| `components/milk/Droplets.tsx` | One `InstancedMesh`. Droplets swell at peak tips, break away and follow `p0 + v t - g t^2 / 2`. Positions are analytic, so pause, scrub and replay always match. Drops that land in the glass disappear. |
| `components/milk/MilkScene.tsx` | Canvas, studio lighting (softboxes and dark strips for glass edges), contact shadow, camera push-in and pointer parallax. |
| `components/milk/MilkInMotion.tsx` | Page UI: heading, stage label, progress bar and clickable timeline, all controls. |

No per-frame React state: the timeline mutates a plain object that the 3D components read in `useFrame`. Only the
stage label changes React state, and only when the stage changes.

## Timeline

| Time | Stage |
|---|---|
| 0-2 s | Empty glass |
| 2-5 s | Pour begins (stream falls 2-3.2 s) |
| 5-8 s | Level rises |
| 8-9 s | Approaches the brim, camera pushes in |
| 9-10 s | Crown splash |
| 10-12 s | Droplets fly |
| 12-14 s | Falls back and settles |
| 14-17 s | Final composition held |
| 17-18.6 s | Glass drains, then it replays |

## Controls

Play, Pause, Replay, speed 0.5x / 1x / 2x, Milk Pouring on/off (hides the stream), Splash Particles on/off (hides the
droplets). Click a stage name under the progress bar to jump to it.

## Performance

- Droplets use one instanced draw call; the crown, stream and surface are updated in place (no allocation per frame).
- Geometries are created once and disposed on unmount.
- On screens up to 768 px wide: fewer droplets (40 instead of 72), lower mesh and environment resolution, pixel ratio capped at 1.5.

## Limits

- The crown is a procedural approximation, not a fluid solver, so it will not match a rendered simulation frame for frame.
- No depth-of-field post effect yet (would need `@react-three/postprocessing`).
- The 3D bundle adds a few hundred KB; the page loads it on the client only.
- Checked with software WebGL in headless Chrome (frames at 7 key times, no console errors). Not measured on a real GPU or phone.
