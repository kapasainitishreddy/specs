# SPECS Field Guide — PREPARATION NOTES, not official skill output

**status: prep-draft (NOT plan-lens-generated or approved)**

This preparatory document preserves the user's already-stated product decisions so the organizer's **plan-lens** interview can be done efficiently in Lens Studio. It must not be substituted for the official skill's generated `devpost/design-brief.md`. The user should review and approve that skill output.

## Core idea

SPECS is a broad real-world assistant, but this hackathon submission focuses on one spatial moment: guiding a person through a **stationary bicycle-chain repair training scenario** using a model and human-confirmed, safety-first steps.

The wider product has six modules (Communicate, Repair, Everyday, Companion, Inspect, Learn); this project is a focused demonstration of Repair. Object-first selection and evidence-based confirmation are inspired by lessons from the Meta winners ControlAnything and Punchwalk, but no winner source code is copied.

## Spatial moment

A bike-chain/sprocket training prop sits at reachable display scale approximately 1.0–1.5 meters ahead, slightly below eye level. One compact card appears near the relevant component. Highlighted components change for each step. The user keeps their hands available; content clears when dismissed or stopped.

## Interaction

The user pinches START, CONFIRM, NEXT, BACK, STOP or RESET on large SIK Interactable targets. Mouse-click equivalents must work in Lens Studio Preview. Object selection is explicit; it is NOT automatic recognition. Voice is optional future work and must have button fallback.

## Intended observable results

1. START begins a guided five-step sequence.
2. NEXT refuses to advance before the user taps CONFIRM.
3. Each step highlights the correct training part and shows one short instruction.
4. STOP blocks progression and displays a safety message; RESET restores neutral state.
5. Finishing all five confirmations reaches a clear review and completion state.

## Risks and scope decisions to confirm in the official interview

- Final choice of model scale, visual style and exact location relative to the wearer.
- Whether the experience should be strictly a mechanical training prop or an overlay on a real bicycle, using a clearly labeled manual stand-in in Preview.
- Preferred feedback (visual only vs optional sound), reading size and interaction accessibility.
- Whether the main winning moment should remain the bicycle-chain tutorial or move to a different confirmed SPECS scenario.

## After the learner-led official skill

Run `plan-lens` from the `lens-native` project folder with Lens Studio and CLAD connected; approve its actual brief and commit that generated `lens-native/devpost/design-brief.md`, then copy it to repository-root `devpost/design-brief.md` as required by Devpost. Complete the Lens through CLAD and record real Preview and LEAF evidence.
