# RailEffects

**WebGPU-first graphics enhancement engine for games.**

RailEffects is a universal graphics-effects project. Its rendering and post-processing engine is built around **WebGPU and WGSL**: effect passes, shader execution, intermediate render targets and preview rendering are designed to run on the GPU through WebGPU.

> **WebGPU is the graphics technology at the heart of RailEffects.** The effects engine is not based on ReShade and does not use a separate DirectX/Vulkan post-processing backend.

## Architecture boundary

Connecting to an arbitrary existing game is a separate integration problem. A game-specific capture/interop adapter may need native platform APIs to acquire and share the game's frame. That adapter transports frame data; it does **not** replace WebGPU as the RailEffects effects/rendering backend. Compatibility depends on the game, graphics API, drivers and anti-cheat.

## Effects
- MXAO-style ambient occlusion (depth required; normals improve quality)
- Screen-space reflections (SSR; depth and preferably normals required)
- Bloom, tone mapping, color grading, sharpening and vignette
- Fog / atmospheric scattering (depth required for meaningful distance)
- Live parameter changes and JSON presets

## Current prototype status

This is an early WebGPU graphics lab with a generated synthetic preview scene, live controls and JSON presets. The current AO and reflection controls are visual pipeline demonstrations, **not production MXAO or physically accurate reflections**. The preview is not a capture of a running game.

## Run locally

Requirements: Node.js 20+ and a browser/GPU with WebGPU support.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173). WebGPU requires a secure context; localhost is accepted.

Production build:

```bash
npm run build
npm run preview
```

## Project structure
- `src/renderer.js` — WebGPU device, render pipeline and presentation
- `shaders/post.wgsl` — WGSL shader source
- `src/main.js` — live controls and preset management
- `presets/` — example JSON presets
- `docs/` — architecture, limitations and roadmap

## Roadmap
1. WebGPU preview pipeline and live controls.
2. Multi-pass WebGPU render graph and intermediate textures.
3. Depth/normal input interface; depth-aware MXAO-style AO and SSR.
4. Temporal accumulation, denoising and performance profiling.
5. Game-specific frame-capture adapters, validated separately per graphics API.

## License

MIT. See [LICENSE](LICENSE).
