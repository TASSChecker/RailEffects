# RailEffects — WebGPU architecture

## Core rule

**All RailEffects rendering and post-processing effects run through WebGPU.** Shader programs are authored in WGSL and rendered by a WebGPU device. The renderer is not a wrapper around ReShade, and the effects engine is not implemented as DirectX or Vulkan shader passes.

## Pipeline

1. A frame source provides an image and, when available, depth/normal/motion data.
2. The RailEffects WebGPU renderer imports or uploads the supported inputs.
3. WGSL passes execute on the WebGPU device.
4. The final processed image is presented by the WebGPU renderer or handed to a validated platform integration layer.

## Game integration boundary

An existing game's swapchain is not automatically accessible to a WebGPU page. A native capture/interop adapter may therefore be needed for each supported graphics API or game. Its responsibility is frame acquisition, synchronization and resource hand-off. The actual RailEffects effects pipeline remains WebGPU/WGSL.

This is why "WebGPU-powered effects engine" is an accurate project claim, while "works with every game out of the box" is not an accurate claim at this prototype stage.

## Effects and required inputs

| Effect | Inputs for a production implementation |
|---|---|
| MXAO-style AO | Depth; normals strongly improve quality |
| SSR | Color + depth; normals, camera data and motion vectors improve quality |
| Fog | Linearized depth and camera parameters |
| Bloom | HDR color preferred |
| Temporal denoising | Motion vectors and history buffers |

The current synthetic scene only demonstrates controls and the WebGPU shader path. It does not yet implement production-quality MXAO, SSR or game capture.
