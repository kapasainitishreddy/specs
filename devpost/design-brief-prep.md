# SPECS Field Guide — PREPARATION NOTES, not official skill output

**status: prep-draft (NOT plan-lens-generated or approved)**

This preparatory document preserves the user's already-stated product decisions so the organizer's **plan-lens** interview can be done efficiently in Lens Studio. It must not be substituted for the official skill's generated `devpost/design-brief.md`. The user should review and approve that skill output.

## Core idea

SPECS Field Guide helps a beginner learn the layout of a bicycle drivetrain and rehearse five checks for a slipped chain. The learner asked for practical tasks, a myth-inspired story, clear typography and an experience they can demo without owning glasses.

The wider product has six modules (Communicate, Repair, Everyday, Companion, Inspect, Learn); this project is a focused demonstration of Repair. Object-first selection and evidence-based confirmation are inspired by lessons from the Meta winners ControlAnything and Punchwalk, but no winner source code is copied.

## Spatial moment

A virtual bike drivetrain sits about 1.35 meters ahead and slightly below eye level (default). At the reseating step, Ariadne’s gold thread draws the route along the chain, between the rear sprocket and front chainring. One compact card sits beside the model. The route clears when the step ends. The virtual trainer works entirely in Preview.

## Interaction

The user pinches START, CONFIRM, NEXT, BACK, STOP or RESET on large SIK Interactable targets. Mouse-click equivalents must work in Lens Studio Preview. Object selection is explicit; it is NOT automatic recognition. Voice is optional future work and must have button fallback.

## Intended observable results

1. START begins a guided five-step sequence.
2. NEXT refuses to advance before the user taps CONFIRM.
3. Each step highlights the correct training part and shows one short instruction. Step four alone shows the gold chain route.
4. STOP blocks progression and displays a safety message; RESET restores neutral state.
5. Finishing all five confirmations reaches a clear review and completion state.

## Risks and scope decisions to confirm in the official interview

- The user can refine the moment they want a first-time rider to remember. The current prototype uses a brief gold cue on a virtual practice rig (default).
- Comfortable reading distance, brightness and pinch ergonomics on physical SPECS remain untested. Preview gives the learner a simulated hand interaction and a way to inspect spatial placement.

## After the learner-led official skill

Run `plan-lens` from the `lens-native` project folder with Lens Studio and CLAD connected; approve its actual brief and commit that generated `lens-native/devpost/design-brief.md`, then copy it to repository-root `devpost/design-brief.md` as required by Devpost. Complete the Lens through CLAD and record real Preview and LEAF evidence.
