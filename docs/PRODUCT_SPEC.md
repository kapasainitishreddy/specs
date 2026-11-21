# SPECS — Product specification

## Product thesis

People should be able to look at the world, ask a question in their own words, and receive grounded help completing a real task. SPECS should increase human capability rather than automate consequential actions without consent.

**Positioning:** See more. Understand more. Do more.

## Shared interaction loop

1. **Observe:** user supplies a camera frame, photo, voice input, text, or a selected object/task.
2. **Understand:** the system distinguishes observed evidence from assumptions and asks clarifying questions when needed.
3. **Guide:** the system produces a short, ordered, context-aware procedure.
4. **Verify:** the user confirms each step; computer vision may assist only when a validated model supports the task.
5. **Complete:** the user reviews the outcome and may save a local session record.

## Product areas

| Area | User outcome | First demonstrable slice | Not claimed yet |
|---|---|---|---|
| Communicate | Communicate across speech, hearing, and language barriers | Captions, text-to-speech, large phrase board | General sign-language translation |
| Repair | Complete bounded maintenance tasks more safely | Flat-tire and stationary bicycle-chain playbooks with explicit safety gates | Vehicle diagnostics or advanced repair expertise |
| Everyday | Finish common household tasks | Laundry and kitchen-reset playbooks | Universal appliance recognition |
| Companion | Maintain pet-care routines and recognize when to escalate | Dog- and cat-care checklists and ingestion escalation | Veterinary diagnosis or emotion-reading |
| Inspect | Document visible issues and preserve evidence | Photo capture plus structured observation notes | Structural certification or defect diagnosis |
| Learn | Understand invisible processes through interaction | RIPPLE rainfall/drainage/barrier sandbox | Predictive hydrology or validated engineering simulation |

## Shared platform capabilities

- Vision input adapter with explicit permission and visible camera state.
- Voice input/output adapter with browser capability detection.
- Spatial presentation layer that can later map guidance to Lens Studio anchors and overlays.
- Reasoning adapter with a deterministic local fallback and an optional server-side model.
- Local-only session memory with user-controlled save/delete.
- Manual object-first context selection so the user—not an unvalidated model—chooses what is in scope.
- A local evidence ledger that separates observations, hypotheses and actions, with user-triggered export.
- Verification and safety policy layer that can stop or escalate a workflow.

## MVP scope

This repository implements the browser interaction shell, local playbooks, communication board, camera capture, RIPPLE sandbox, safety rules, optional AI adapter, and test suite. It intentionally does not claim to deliver all six areas at production quality.

## Non-goals for this phase

- Always-on recording or background camera capture.
- Facial recognition or identity inference.
- Automatic vehicle control, tool activation, or purchase/action execution.
- Medical, veterinary, structural, or automotive professional certification.
- General-purpose sign-language translation without a validated language-specific model and user evaluation.
- Cloud storage of camera frames or conversation history by default.
