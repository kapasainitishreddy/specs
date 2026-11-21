# CLAD handoff — finish and verify the native SPECS Field Guide

**Use only after** Lens Studio 5.25+, SPECS Base Template dependencies, Lens Studio MCP and CLAD are connected. This file is a build instruction, not evidence that CLAD was run.

## Objective

Build a single spatial learning moment: a user practices reseating a **slipped bicycle chain on a stationary training prop**, hands-free, with instructions anchored to the correct part. The experience teaches process and caution, not real-world diagnosis. The broader SPECS architecture is documented in the repository root.

## Native project contents

- `SPECSFieldGuide.esproj`: template-based Snap SPECS Lens project.
- `Assets/Scene.scene`: original base scene plus controller SceneObject.
- `Assets/Scripts/SPECSFieldGuide.ts`: InteractionKit event bridge, fallback text, anchor marker toggles, public methods for LEAF.
- `Assets/Scripts/GuideEngine.ts`: deterministic state transitions and five authored steps.
- `Assets/Scripts/ObservationBoundary.ts`: provenance type boundary.

## Task for CLAD

Read `devpost/design-brief.md` **after** the user-led plan-lens skill writes and approves it. Preserve that brief's decisions if they differ from defaults below. Build in the existing Lens Studio project; use the Lens Studio MCP and CLAD tools for all scene edits and Preview verification.

1. Place a simple *original* bike chain + rear sprocket training model about 1.0–1.5 m in front of the viewer and slightly below eye level. Do not claim to recognize a real bicycle.
2. Put one short instruction card near the relevant model part rather than an oversized flat screen in front of the face.
3. Use large, distinct SIK Interactable buttons labeled START, CONFIRM, NEXT, BACK, STOP, RESET. Support Preview mouse interaction as well as standard pinch. Avoid custom two-hand or velocity gestures.
4. Wire each SIK Interactable to the matching `SPECSFieldGuide` @input on the pre-attached controller component. Wire five optional marker SceneObjects (wheel, chain, derailleur, sprocket, crank). Assign Text components as needed, otherwise keep the fallback.
5. Ensure `onInteractorTriggerStart` calls only one action per trigger, reset is idempotent, and STOP always returns to a safe message.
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
