# SPECS Field Guide · Ariadne’s Thread

This is a **new native Lens Studio 5.25 project** prepared for the November–December 2026 Learn AR with SPECS hackathon. It is separate from the broader SPECS browser assistant at the repository root.

## What is actually implemented

- A Lens Studio project based on Snap's official **Base Template** (scene, camera/render configuration, .esproj and metadata).
- A scene object that references the custom SPECSFieldGuide TypeScript component.
- An original, deterministic, five-step stationary bicycle-chain training flow with explicit user confirmation.
- A lightweight bicycle-drivetrain schematic and five part highlights, built at runtime by the pre-attached controller.
- Ariadne’s golden thread traces the model’s chain route during the reseating step and clears when the learner moves on, goes back or stops.
- **Practice** opens two quick challenges on the same rig. Name the highlighted derailleur, then decide when to stop for a simulated chain jam. An incorrect answer gives feedback and a retry. Exit returns to Ariadne’s Thread.
- **Home** opens kitchen presets, washer and dryer timers, and a last-saved spot for the glasses. Use the phone companion to type custom groceries, set precise durations or export a calendar alert.
- Contextual UI Kit buttons for Start Training, Back, Confirm, Next, Stop and Reset. The controller creates these controls itself and accepts individual Inspector overrides.
- A world-space instruction card, confirmation prompts and progress beside the rig.
- **More Modes** opens an inspection sample, a three-step laundry guide, a private dog and flower journal, a three-round visual pattern game, a quiet check-in, and a privacy screen. Use **All modes** to switch activities or **Bike lesson** to return to the rig.
- Quiet offers optional grounding and breathing cues plus a clearly labeled, manually triggered wearable simulation. The Lens receives no live wearable readings, collects no camera or microphone media, and makes no health inference. The journal stores confirmed counts and sample issue categories in local Lens storage.
- An observation provenance layer that distinguishes user selection from unverified model inference.
- Native Node.js tests cover guide behavior, route visibility, practice decisions, provenance, activity state and the quiet check-in. The project also includes a script to restore the official Snap template assets.

**Status:** Lens Studio 5.25 compiled Ariadne’s Thread. A SPECS 27 Interactive Preview run verified all five checks, the gold route, review, completion and reset. An earlier run covered the supporting modes. [Preview acceptance record](../devpost/NATIVE_LEAF_TEST_PLAN.md)

## Source provenance

The Lens bundles **Atkinson Hyperlegible Next Regular**, imported from Google Fonts. The larger instruction and button labels use this face. The pattern game keeps the Lens Studio default font for its three geometric symbols. [Font source](https://github.com/googlefonts/atkinson-hyperlegible-next) · [SIL Open Font License 1.1](vendor/Atkinson-Hyperlegible-Next-OFL.txt)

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

Open `lens-native/SPECSFieldGuide.esproj` in Lens Studio and start Interactive Preview. Look slightly below eye level for the bicycle rig and choose **Start Training**. Confirm each check before choosing Next. Use Stop to halt the training, and Reset to return to the start. Run the official planning skill **from the lens-native directory** with the project open for the hackathon workflow.

Do not run `npm run lens:deps` in an offline environment: it needs public GitHub and Git LFS connectivity. The script fails clearly if Git LFS binaries cannot be resolved. The original Snap binary assets stay untracked in this repo.

The portable project compiled and initialized in SPECS 27 Interactive Preview from a clean export after restoring the Snap assets. Allow Lens Studio time to import and compile the packages on first open. For MCP-driven pinches, Lens Studio can install its own inspection and interaction helpers. If those tools report a missing `Leaf.lspkg`, install **Leaf 4.0.0** through Lens Studio’s Asset Library and let the editor finish compiling before retrying.

### Pair Home with the phone companion

**Home** saves on the Lens by default. To share its actions with the browser and phone, serve SPECS Home at a trusted HTTPS origin, open **Pair devices**, and copy its private link. In your local Lens Studio copy, set the controller's **Home Pair Link** input to that link. Keep the token out of Git. Open Home and choose **Sync** to refresh remote edits. A saved spot is a manual note with a timestamp. [Snap Internet access documentation](https://docs.lensstudio.com/develop/capabilities/cloud-networking-and-storage/networking/internet-access)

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

The native unit tests run in Node.js. The [Preview acceptance record](../devpost/NATIVE_LEAF_TEST_PLAN.md) covers the separate editor runs.

## Boundaries

- No sign-language interpretation or automatic bicycle recognition.
- No remote camera analysis or cloud inference.
- No physical repair is automatically completed by AI.
- No vehicle or building safety certification.
- Training only; the real work requires following the bike manufacturer's instructions and stopping for unsafe conditions.
