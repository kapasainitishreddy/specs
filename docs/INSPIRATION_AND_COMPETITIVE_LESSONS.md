# Inspiration and product lessons

This file records design patterns to investigate and implement independently. It does not claim that SPECS reuses competitors' code or assets.

## Patterns worth adopting

- **Object-first interaction:** let a person select or point to an object, then state the desired outcome. Keep the selected object and user intent visible so the assistant does not silently switch context.
- **Evidence capture:** convert a spoken observation or user-confirmed note into a timestamped record. Preserve the difference between what was seen, what was inferred, and what still needs professional review.
- **Guided repair:** present short, ordered steps; ask for explicit confirmation; stop when the environment or task becomes unsafe.
- **Hands-free accessibility:** captions, speech output, large text, and voice controls should work without requiring precise gestures.
- **Consent and least privilege:** no always-on camera, no background recording, and no physical action without explicit user approval.

## Competition references from prior research

- ControlAnything: object selection and user-directed interaction are useful patterns for SPECS' future object-first workflow.
- Punchwalk: voice/pointing-based inspection and evidence records are useful patterns for SPECS Inspect.
- Fix-it Lens: bounded, stepwise repair guidance is a useful pattern for SPECS Repair.
- Meta AI Glasses Impact Grant use cases: accessibility, daily routine support and hands-free workforce guidance reinforce the need for practical, task-specific value.

These are inspiration and competitive context only. SPECS should create its own implementation, test evidence and asset provenance.

## What must be better than a demo wrapper

1. Every capability must distinguish direct observation from inference.
2. A task should produce an observable result, not just a fluent answer.
3. Human confirmation is required at consequential steps.
4. Failure, uncertainty and unsupported requests must have visible paths.
5. The product should work in a useful degraded/local mode when no model is configured.

## Implemented in the SPECS foundation

The following are original implementations of broad interaction lessons, not copied winner code:

| Reference | Winner pattern | SPECS implementation | Boundary |
|---|---|---|---|
| ControlAnything (Meta Indie 1st) | Select a real object, state intent, then present a controlled interaction | Manual object and intent selector in the task workspace | No automatic object detection, generated device connector, or device control |
| Punchwalk (Meta Startup 1st) | Timestamped, inspectable evidence records with human review | Local evidence ledger for observations, hypotheses and actions; JSON export | No video analysis, pointing detection, automatic defect recognition, or cloud sync |
| Fix-it Lens (project-gallery inspiration) | Short, bounded repair guidance | Flat-tire and stationary bicycle-chain playbooks with explicit stop conditions | No vehicle diagnostics or live mechanical vision model |
| OurLife (AI Glasses Impact Grant recipient) | In-the-moment support for daily routines | Laundry, kitchen reset, dog-care and cat-care checklists | No cognitive diagnosis or caregiver monitoring |
| Proformance-AI / Strategic Workforce Development (grant recipients) | Hands-free, stepwise field guidance and safety coaching | Read-aloud task steps, voice request input and user-confirmed progress | No live roadside diagnostics or glasses integration |

The official Meta winners article describes ControlAnything's object selection and agent-built device connectors, and Punchwalk's timestamped transcripts, photos, pointing gestures, proposed fixes and return-visit comparison. SPECS borrows the product lessons while deliberately omitting automatic device control and computer-vision claims until those capabilities are independently implemented and validated.
