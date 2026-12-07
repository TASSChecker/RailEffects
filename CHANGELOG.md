# Changelog

## 0.2.0 — Desktop and live-capture foundation

- Added Electron desktop application shell with context isolation and sandboxed renderer.
- Added Windows x64 NSIS installer and portable EXE packaging configuration.
- Added GitHub Actions workflow for Windows builds and tag-based GitHub Releases.
- Added desktop window/screen source enumeration and live capture selection.
- Added WebGPU external-video-texture path for processing captured game frames.
- Added live color-based bloom, grading, sharpen, vignette and atmospheric tint controls.
- Marked MXAO and SSR unavailable for color-only captures instead of presenting approximations as real depth effects.
- Kept the synthetic WebGPU preview for development and diagnostics.

**Validation note:** source and packaging workflow are committed; a Windows Actions build and on-device capture test are still required before calling this a verified release.

## 0.1.1 — WebGPU Edition

- Added WebGPU renderer and WGSL post-processing preview.
- Added live effect controls and JSON preset import/export.
- Added initial architecture and technical roadmap.
