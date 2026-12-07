# Windows desktop build

RailEffects is packaged as a self-contained Electron desktop application. End users do not need Node.js, npm, a browser or a local development server.

## Local developer build

Requirements: Windows 10/11 x64 and Node.js 22.

```powershell
npm install
npm run package:win
```

Installers and portable executable are written to `release/`:
- `RailEffects-Setup-<version>.exe` — NSIS installer.
- `RailEffects-<version>.exe` — portable build (filename may include architecture/version).

## Automated build

GitHub Actions builds Windows x64 installers when manually started or when a `v*` tag is pushed. The workflow stores the EXE files as an Actions artifact. A version tag also creates a GitHub Release and attaches the installers.

## Runtime requirements and limitations

Electron bundles its Chromium runtime; the user does not install a browser or Node.js. WebGPU availability still depends on a compatible GPU, graphics driver and Chromium's supported backend. The app reports when WebGPU cannot initialize.

This desktop packaging milestone does not magically provide access to arbitrary game frames. A real game integration requires a native capture/interop adapter with per-game/per-graphics-API validation. Until such an adapter is implemented, the current canvas is a generated preview, not a live game image. MXAO and SSR remain depth-input-dependent roadmap work, not finished production effects.
