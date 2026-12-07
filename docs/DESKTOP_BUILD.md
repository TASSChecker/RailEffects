# Windows desktop build

RailEffects is packaged as a self-contained Electron desktop application. End users do not need Node.js, npm, a browser or a local development server.

## Local developer build

Requirements: Windows 10/11 x64 and Node.js 22.

```powershell
npm install
npm run package:win
```

Installers and portable executable are written to `release/`:
- `RailEffects-0.2.0-nsis-x64.exe` — NSIS installer.
- `RailEffects-0.2.0-portable-x64.exe` — portable build.

## User workflow

1. Run the installer or portable EXE.
2. Launch RailEffects.
3. Start the game in windowed or borderless mode.
4. Select the game window (or display) in the capture list.
5. Click **Capture game** and adjust the live WebGPU color effects.
6. Stop capture to return to the synthetic preview.

No separate Node.js/browser installation is needed. WebGPU still requires a compatible GPU and current graphics drivers.

## Automated build

GitHub Actions builds Windows x64 installers when manually started or when a `v*` tag is pushed. The workflow stores the EXE files as an Actions artifact. A version tag also creates a GitHub Release and attaches the installers.

## Current limitations

Desktop capture supplies the visible color image, not the game's internal depth or normal buffers. Bloom, color grading, sharpen, vignette and a screen-space atmospheric tint are processed through WebGPU. True MXAO, depth of field and SSR are not available from a color-only capture; they need a validated game/API adapter that provides depth and related scene data.

Capture compatibility depends on the game, Windows capture behavior, display mode, GPU driver and anti-cheat. Windowed/borderless capture is the intended initial path. Exclusive fullscreen, HDR, protected content and some anti-cheat configurations may prevent capture or behave differently.

The Windows EXE build and live capture path must pass CI and real-device testing before this version can be described as a verified stable release.
