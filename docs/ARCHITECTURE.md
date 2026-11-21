# Architecture

## Current runtime

The first implementation is a dependency-free browser application served by a small Node.js server bound to loopback by default. It is a local prototype, not a hardened public API. The UI uses native browser APIs; business rules are isolated in testable ES modules.

```text
Browser UI
  ├─ Camera / photo adapter ──> in-memory frame only
  ├─ Speech adapter ──────────> browser SpeechRecognition / SpeechSynthesis
  ├─ Playbook planner ────────> deterministic task instructions
  ├─ Safety policy ───────────> allow / caution / escalate
  ├─ RIPPLE simulator ────────> deterministic teaching model
  ├─ Local session storage ──> user-approved metadata only
  └─ Optional AI client ──────> same-origin /api/assistant
                                  └─ server-side provider adapter
```

## Trust boundaries

- Camera and microphone permissions are requested only after a direct user action.
- Image frames stay in browser memory unless the user explicitly sends a request while an AI provider is configured.
- AI credentials are read only by the server from environment variables. They are never embedded in browser assets.
- Model output is treated as untrusted text and rendered as text, not executable HTML.
- A model response cannot override the deterministic safety gate or mark a step complete.
- Local history stores only task identifiers, timestamps, and completion counts; it does not store images or raw transcripts.
- No analytics, tracking pixels, or background recording are included.

## AI adapter contract

`POST /api/assistant`

```json
{
  "moduleId": "repair",
  "prompt": "Help me understand this flat tire",
  "imageDataUrl": "data:image/jpeg;base64,..."
}
```

The image is optional. The server validates size, type, and module ID before forwarding to a configured OpenAI-compatible chat-completions endpoint. If credentials/model are absent, it returns `503 provider_not_configured`; the client must show the limitation and keep the deterministic playbooks available.

## Spatial adapter boundary

The browser prototype does not claim world tracking or spatial anchoring. Future Lens Studio work should implement a small adapter with:

- `observeFrame()` — deliver a user-authorized camera observation.
- `showInstruction(anchor, instruction)` — display a bounded overlay.
- `confirmStep(stepId)` — accept an explicit user confirmation.
- `clearOverlays()` — remove all guidance on stop/exit.

The Lens implementation must own actual Snap camera permissions, tracking, and rendering. Do not emulate those capabilities in the web app and describe them as native AR.

## Scaling path

Keep capability modules independent behind shared input/output contracts. Add model providers only behind the server adapter. Add persistent sync only after explicit opt-in, data minimization, retention controls, and a threat model. Add real sign recognition only after selecting a sign language, sourcing licensed data, validating signer diversity, and conducting Deaf-community co-design.
