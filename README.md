# RailEffects

**RailEffects 0.2 — Windows desktop foundation for a WebGPU-first game graphics enhancement engine.**

RailEffects is a universal graphics-effects project. Its rendering and post-processing engine is built around **WebGPU and WGSL**. The Windows desktop app bundles Electron/Chromium, so end users do not need to install Node.js, npm or a separate browser.

## What is included in 0.2

- Windows x64 NSIS installer and portable EXE build pipeline.
- Desktop shell with isolated preload and restricted navigation.\n- Selectable window/screen capture for windowed and borderless games.\n- Live captured frames imported into the WebGPU pipeline as external video textures.\n- Color-based live effects: bloom, grading, sharpen, vignette and atmospheric tint.
- WebGPU renderer and WGSL shader pipeline.
- Live effect controls and JSON preset import/export.
- Automated Windows packaging through GitHub Actions.

## Architecture boundary

Connecting to an arbitrary existing game is a separate integration problem. A game-specific capture/interop adapter may need native platform APIs to acquire and share the game's frame. That adapter transports frame data; it does **not** replace WebGPU as the RailEffects effects/rendering backend. Compatibility depends on the game, graphics API, drivers and anti-cheat.

## Effects status

| Effect | Current status |
|---|---|
| Bloom | Preview control / prototype shader |
| MXAO / ambient occlusion | Approximation only; real implementation needs depth and preferably normals |
| SSR reflections | Approximation only; real implementation needs color, depth, normals and camera data |
| Fog | Preview approximation; depth-aware fog is planned |
| Color grading | Prototype |
| Sharpen | Prototype |
| Vignette | Prototype |
| Depth of field | Planned |
| Temporal accumulation / denoising | Planned |

**Important:** the current preview is a generated test scene, not a live game capture. Ordinary desktop capture provides color only: production MXAO and SSR still need depth/normal buffers from a game-specific adapter. Capture compatibility varies by game, display mode, Windows and GPU driver. We will not label placeholder effects as finished.

## Build the Windows app

Developer requirements: Windows 10/11 x64 and Node.js 22.

```powershell
npm install
npm run package:win
```

The `release/` folder contains:
- `RailEffects-0.2.0-nsis-x64.exe` — installer.
- `RailEffects-0.2.0-portable-x64.exe` — portable executable.

End users run either EXE; no separate Node.js/browser installation is required. WebGPU still requires a supported GPU and current graphics drivers.

GitHub Actions can build the EXEs from **Actions → Windows desktop build → Run workflow**. Pushing a `v*` tag also creates a GitHub Release with the EXE files attached.

## Run the development preview

```powershell
npm install
npm run dev
```

## Project structure

- `electron/` — desktop main process and secure preload
- `src/renderer.js` — WebGPU device, render pipeline and presentation
- `shaders/post.wgsl` — WGSL shader source
- `src/main.js` — live controls and preset management
- `presets/` — example JSON presets
- `docs/` — architecture, desktop build and roadmap

## Next engineering milestones

1. Render graph with intermediate color/depth/normal textures.
2. Real depth-aware AO, multi-pass bloom and SSR prototype.
3. Native Windows Graphics Capture / graphics-API interop research and adapter.
4. Per-game compatibility profiles, diagnostics and anti-cheat-safe integration validation.
5. Performance profiling, installer signing and stable release channel.

## License

MIT. See [LICENSE](LICENSE).
