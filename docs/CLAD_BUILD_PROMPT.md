# Snap CLAD build brief — SPECS Field Guide

Use this brief only after opening the official Learn AR with SPECS skill pack and the current Lens Studio / Snap CLAD tools. This is a build brief, not evidence that CLAD has been run.

## Objective

Create a new Lens Studio Lens that demonstrates the SPECS interaction loop: **Observe → Understand → Guide → Verify → Complete**. The Lens must be immediately understandable in Preview and must not imply unimplemented computer vision or sign-language translation.

## Primary experience: RIPPLE Miniature Town Lab

- Present a clean, spatial miniature town with a road, homes, drainage channel, and a movable flood barrier.
- Provide three user-adjustable controls: rainfall, drainage, and barrier height.
- Animate an illustrative water level as controls change.
- Show a compact explanation of the cause-and-effect change.
- Include a visible label: "Illustrative learning model — not a flood forecast or engineering assessment."
- Include reset and accessible text controls.

## Optional supporting interaction: SPECS Guide Card

- Show one short, user-controlled task card.
- Let the user advance only by tapping/confirming a step.
- Keep the instruction card readable, anchored, and dismissible.
- No automatic physical action, no background recording, no identity recognition.

## Implementation constraints

- Use Lens Studio's supported scene, scripting, and UI components.
- Keep state transitions explicit and deterministic.
- Provide reset/exit behavior that clears overlays and returns the Lens to a safe neutral state.
- Use only original or properly licensed assets; document every third-party asset.
- Avoid external network calls in the Lens unless explicitly required and reviewed.
- Do not label the experience "AI vision" unless a real model is integrated and its output is visibly distinguished from deterministic demo behavior.

## Acceptance checks

1. Lens opens in Preview without script/runtime errors.
2. All three controls change the visualization and explanation.
3. Reset returns all controls and the scene to baseline.
4. Every overlay can be dismissed.
5. Text remains legible on supported preview aspect ratios.
6. No camera/microphone permission is requested unless the Lens actually needs it.
7. The safety/disclaimer label remains visible in the simulation.
8. Record the exact Lens Studio version, CLAD run, MCP evidence, and Preview test result.
