# SPECS Field Guide — native Snap Lens Studio foundation

This is a **new native Lens Studio 5.25 project** prepared for the November–December 2026 Learn AR with SPECS hackathon. It is separate from the broader SPECS browser assistant at the repository root.

## What is actually implemented

- A Lens Studio project based on Snap's official **Base Template** (scene, camera/render configuration, .esproj and metadata).
- A scene object that references the custom SPECSFieldGuide TypeScript component.
- An original, deterministic, five-step stationary bicycle-chain training flow with explicit user confirmation.
- An InteractionKit controller with START, NEXT, CONFIRM, BACK, STOP and RESET callbacks (the Interactable references must still be wired in Lens Studio).
- Optional world-space text fallback and step-specific anchor marker inputs.
- An observation provenance layer that distinguishes user selection from unverified model inference.
- Twenty local Node.js state/provenance tests and a source-verified official asset bootstrap script.

**Not yet done:** full native UI layout, 3D bicycle/training object, InteractionKit button objects/Inspector wiring, automated LEAF integration tests in the real editor, Lens Studio MCP/CLAD execution, or Preview verification. Do not call this Lens fully working until those pass.

## Source provenance

Official Snap sample source pinned to `specs-devs/samples` commit `ea277158a476bbd6b23eb7ebc634809912a7d069` (17 November 2026, Lens Studio 5.25.0, SPECS 27). The starter .esproj, Scene.scene, render assets and package metadata come from `Base Template/`; see `vendor/SnapSamples_LICENSE.md` for licensing and developer terms.

This repo does **not** redistribute official binary .lspkg or HDR LFS assets. They must be downloaded directly from the pinned official source.

## Setup on Windows or macOS

Prerequisites: Lens Studio 5.25+, Git, Git LFS, Node.js 22+, an agent supporting CLAD and the Lens Studio MCP.

```bash
git clone https://github.com/kapasainitishreddy/specs.git
cd specs
git checkout feat/specs-native-field-guide-20261121
git lfs install
npm run lens:deps
npm run test:lens
```

Then open `lens-native/SPECSFieldGuide.esproj` in Lens Studio. The native Scene includes the SPECS controller; the editor must compile its scripts and the CLAD task still needs to create/wire interaction buttons and spatial target geometry. Run the official planning skill **from the lens-native directory** with the project open.

Do not run `npm run lens:deps` in an offline environment: it needs public GitHub and Git LFS connectivity. The script fails clearly if Git LFS binaries cannot be resolved. The original Snap binary assets stay untracked in this repo.

## Official organizer workflow still required

1. In Lens Studio, open the .esproj file. Connect the Lens Studio MCP to your coding agent.
2. Install Snap CLAD per [official setup](https://docs.lensstudio.com/build-with-ai/clad/about/what-is-clad).
3. From `lens-native/`, install the [Devpost Learn skill pack](https://github.com/challengepost/learn-specs) and run `plan-lens`. The learner makes the final design decisions and approves the generated `lens-native/devpost/design-brief.md`.
4. Copy that approved brief into repository-root `devpost/design-brief.md` for judging. `devpost/design-brief-prep.md` is only a prep note and **does not** prove the skill ran.
5. In a fresh agent chat in the same Lens Studio folder, follow `CLAD_HANDOFF.md` and build with CLAD, Lens Studio MCP, and real LEAF tests.
6. Capture evidence from the **actual Lens Studio Preview** and record a public video shorter than 3 minutes.

## Verify locally

```bash
npm run test:lens
npm test
```

Twenty state/provenance tests run without Lens Studio, but they do **not** establish that the Lens renders or pinches work in Preview.

## Boundaries

- No sign-language interpretation or automatic bicycle recognition.
- No remote camera analysis or cloud inference.
- No physical repair is automatically completed by AI.
- No vehicle or building safety certification.
- Training only; the real work requires following the bike manufacturer's instructions and stopping for unsafe conditions.
