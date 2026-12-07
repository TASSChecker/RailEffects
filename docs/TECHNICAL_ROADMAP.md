# Technical roadmap

## Why the game bridge is separate

A WebGPU renderer cannot simply take over an arbitrary game's DirectX/Vulkan swapchain. Capture, synchronization, resource sharing, presentation and anti-cheat compatibility are API- and game-specific. RailEffects therefore keeps the effect engine independent from capture adapters.

## Depth-dependent effects

- MXAO-style occlusion needs a depth buffer. Reliable world-space radius and stable contact shadows benefit from linearized depth and normals.
- SSR needs color + depth and ideally normals, camera matrices and motion vectors. Screen-space methods cannot reflect objects outside the visible frame and need fallback/denoising.
- Fog distance should be reconstructed from depth; the current synthetic preview only demonstrates the control path.

## Milestones

1. WebGPU lab (current): live controls, preset JSON, shader pipeline.
2. Render graph: intermediate textures, depth/normal inputs, ping-pong passes.
3. Effects: multi-pass bloom, depth-aware AO, hierarchical SSR, temporal accumulation and denoising.
4. Adapters: evaluate DX11/DX12/Vulkan capture paths individually.
5. Installer, diagnostics, profiles and compatibility database.
