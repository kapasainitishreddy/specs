# Snap sample integration decisions — source-backed

Snap's official samples: https://github.com/specs-devs/samples
Pinned commit: `ea277158a476bbd6b23eb7ebc634809912a7d069`, licensed as specified in `vendor/SnapSamples_LICENSE.md`.

| Official sample | What we actually use now | Future use (not wired) |
|---|---|---|
| **Base Template** | Copied .esproj, scene, camera and render configuration and package metadata; binary packages restored on local device from upstream LFS | Native Preview and production deployment after editor validation |
| **Essentials / PreviousNext** | Studied its InteractionKit Interactable callback and previous/next navigation patterns, then authored an independent guide controller | Extended pinch/drag interactions and visual treatments |
| **Crop** | No code copied | User-consented camera-region selection to focus vision requests |
| **Depth Cache** | No code copied | Pixel-to-world anchors when a validated vision/depth pipeline exists |
| **AI Playground** | No code copied | Optional Remote Service Gateway voice/vision/LLM integrations when configured and evaluated |
| **Agent Manager** | No code copied | Future tool orchestration with explicit user approvals; do not import its Supabase/Bridge infrastructure for a simple local trainer |
| **Throw Lab** | No code copied | Physical interaction conventions for the educational RIPPLE module, not this repair Lens |
| **Voice Playback** | No code copied | Audio controls when voice is actually verified on target hardware |

**No extra sample packages are hidden in this codebase.** The only binary assets restored are Base Template dependencies. That keeps a competition submission small, understandable and license-traceable.

Direct official links:
- [Base Template](https://github.com/specs-devs/samples/tree/ea277158a476bbd6b23eb7ebc634809912a7d069/Base%20Template)
- [Essentials](https://github.com/specs-devs/samples/tree/ea277158a476bbd6b23eb7ebc634809912a7d069/Essentials)
- [Crop](https://github.com/specs-devs/samples/tree/ea277158a476bbd6b23eb7ebc634809912a7d069/Crop)
- [Depth Cache](https://github.com/specs-devs/samples/tree/ea277158a476bbd6b23eb7ebc634809912a7d069/Depth%20Cache)
- [AI Playground](https://github.com/specs-devs/samples/tree/ea277158a476bbd6b23eb7ebc634809912a7d069/AI%20Playground)
- [Agent Manager](https://github.com/specs-devs/samples/tree/ea277158a476bbd6b23eb7ebc634809912a7d069/Agent%20Manager)
