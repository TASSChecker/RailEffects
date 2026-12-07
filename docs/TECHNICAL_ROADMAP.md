# Technical roadmap

## Implemented foundations

1. WebGPU/WGSL preview renderer and live controls.
2. Electron desktop shell, Windows x64 installer and portable EXE workflow.
3. Desktop window/screen capture through Electron desktopCapturer.
4. Captured video frames imported as WebGPU external textures for live color post-processing.

## Capture boundary

The current capture path uses Windows desktop/window capture exposed through Electron/Chromium. It captures visible pixels, not the game's internal render targets. It is most suitable for windowed and borderless modes; exclusive fullscreen, protected content, overlays, anti-cheat policies, HDR and multi-GPU configurations may behave differently.

A color-only capture cannot provide a real depth buffer. Therefore it cannot produce true MXAO or physically grounded SSR. Those effects must remain marked unavailable until a validated game/API adapter supplies depth, normals and camera data. Never silently substitute a screen-space vignette and call it MXAO.

## Next milestones

1. Validate packaged EXE and WebGPU external-texture import on Windows 10/11 + NVIDIA/AMD/Intel GPUs.
2. Add capture diagnostics, frame pacing, resolution scaling and robust source reconnect.
3. Build multi-pass render graph and temporal history textures.
4. Research native depth extraction/interop adapters per graphics API and game.
5. Implement real depth-aware AO, SSR, denoising and performance presets once depth data is available.
