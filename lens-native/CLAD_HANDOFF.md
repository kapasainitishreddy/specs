# CLAD handoff — finish and verify the native SPECS Field Guide

**Use only after** Lens Studio 5.25+, SPECS Base Template dependencies, Lens Studio MCP and CLAD are connected. This file is a build instruction, not evidence that CLAD was run.

## Objective

Build a single spatial learning moment: a user practices reseating a **slipped bicycle chain on a stationary training prop**, hands-free, with instructions anchored to the correct part. The experience teaches process and caution, not real-world diagnosis. The broader SPECS architecture is documented in the repository root.

## Native project contents

- `SPECSFieldGuide.esproj`: template-based Snap SPECS Lens project.
- `Assets/Scene.scene`: original base scene plus controller SceneObject.
- `Assets/Scripts/SPECSFieldGuide.ts`: UI Kit controls, instruction card, progress, and public methods for LEAF.
- `Assets/Scripts/TrainingRig.ts`: procedural drivetrain schematic and part highlights.
- `Assets/Scripts/GuideEngine.ts`: deterministic state transitions and five authored steps.
- `Assets/Scripts/ObservationBoundary.ts`: provenance type boundary.

## Task for CLAD

Read `devpost/design-brief.md` **after** the user-led plan-lens skill writes and approves it. Preserve that brief's decisions if they differ from defaults below. Build in the existing Lens Studio project; use the Lens Studio MCP and CLAD tools for all scene edits and Preview verification.

1. Open the existing training station in Interactive Preview and verify that its drivetrain and yellow part highlights render.
2. Refine the card and rig placement around the relevant part. Start with the authored distance of 1.35 m and check legibility while moving the Preview camera.
3. Check the existing Start Training, Confirm, Next, Back, Stop, and Reset UI Kit buttons with Preview mouse input and standard pinch simulation.
4. Keep the generated controls and part highlights unless the approved brief calls for authored scene objects. Use existing Inspector overrides for any replacements.
5. Verify one action per press, repeatable Reset, and a clear halt state after Stop.
6. Give visual feedback: current highlighted part, step number, action label, confirmation status, and a clear warning when a step must not proceed.
7. Implement a readable neutral UI state before START and hide unrelated guidance until the step needs it. Never record/identify people or take a photo without opt-in.
8. Use CLAD + Lens Studio MCP to compile, open the Preview, run LEAF tests, inspect failures and fix actual faults. Do not represent the browser prototype as the native Preview.
9. Record the Lens Studio version, CLAD build operations, LEAF test results and Preview screenshots under `lens-native/evidence/`. If a test cannot run, label it blocked.

## Acceptance cases (for real Preview + LEAF)

- Native project opens with no missing asset or compilation errors.
- Manual START opens step 1, with a visible training target and a legible title.
- NEXT before CONFIRM visibly refuses to advance.
- CONFIRM enables NEXT; NEXT highlights the correct model part.
- BACK returns to the previous step and invalidates downstream confirmation.
- STOP displays a safe halt message; NEXT/CONFIRM remain blocked.
- RESET clears progress and returns to neutral.
- After all five confirmations, the final review and complete states appear.
- All buttons are reachable in Preview with the mouse and visible inside the glasses field of view.
- No real-world recognition, sign-language translation or AI judgement is implied by deterministic triggers.

## Final submission criteria

Only mark this Lens ready once it is built with CLAD in Lens Studio, tested in real Preview, and the approved skill-generated brief, video and judge-accessible repository are present. **Do not fabricate** MCP, LEAF or preview logs.
