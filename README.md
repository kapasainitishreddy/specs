# SPECS

**See more. Understand more. Do more.**

SPECS is a privacy-first, multimodal real-world assistant built around one shared loop:

**Observe → Understand → Guide → Verify → Complete**

It brings together accessibility and communication, repair, everyday chores, pet care, inspection, and interactive learning. RIPPLE, ECHOCASE and SPECTRA are learning experiences inside the platform, not separate products.

## First working foundation

- Six capability areas: Communicate, Repair, Everyday, Companion, Inspect and Learn.
- User-controlled camera start/stop, frame capture and photo upload. Camera input is not analyzed unless the user explicitly sends a request to a configured model.
- Manual object-first selector inspired by Meta hackathon winner ControlAnything. The user selects the object and desired outcome; this is not automatic object recognition or device control.
- Guided playbooks: car flat tire, stationary bicycle-chain reset, laundry, 10-minute kitchen reset, dog care, cat care and issue documentation.
- Deterministic safety gates for roadside danger, vehicle-critical systems, gas/fire, electrical hazards, pet emergencies and structural concerns.
- Communication board, speech output and browser speech captions. A phrase can request a qualified ASL interpreter; **automatic sign-language recognition/translation is not implemented**.
- Punchwalk-inspired local evidence ledger: timestamped observations, hypotheses and actions, with deletion and JSON export. Images and transcripts are not stored in the ledger.
- RIPPLE flood-town teaching sandbox, ECHOCASE fictional evidence timeline and SPECTRA push/friction visualization.
- Optional server-side OpenAI-compatible model adapter. Disabled until configured; no API key is shipped to the browser.
- Local-only session metadata, no analytics, no account requirement and no image persistence.

## Run locally

Requires Node.js 20 or newer. No npm dependencies are required.

```bash
npm run dev
```

Open http://localhost:4173.

Run checks:

```bash
npm test
npm run check
npm run build
npm start
```

## Competition inspiration

The official Meta Global AI Developer Hackathon winners article describes ControlAnything's object-first selection and tool-tested device connectors, and Punchwalk's timestamped inspection records and human review. SPECS adapts those product lessons independently and deliberately avoids claiming the winners' unimplemented perception, device-control or glasses capabilities.

See [winner-inspired implementation notes](docs/INSPIRATION_AND_COMPETITIVE_LESSONS.md).

## Learn AR with SPECS

**SPECS Field Guide** is the separate native hackathon entry: a five-step bicycle-chain training Lens with instructions next to the relevant part. The [Lens Studio project](lens-native/SPECSFieldGuide.esproj) contains the native foundation. See the [submission checklist](devpost/ACCEPTANCE_CHECKLIST.md) for setup, build status, and the evidence still needed.

## Important truth-in-labeling

This is a working browser prototype and shared product foundation—not a finished AR Lens, smart-glasses app or production AI system. Sign-language translation, automatic object recognition, live vehicle diagnostics, veterinary diagnosis, structural certification and calibrated flood/physics simulation are not claimed.

## License

MIT. See [LICENSE](LICENSE).

## Native SPECS Lens Studio project — development branch

The new `lens-native/` project is based on the official Snap 5.25 Base Template and adds a scripted Field Guide with 20 independently tested state/provenance cases. Its source, attribution, and CLAD setup are on the [native Lens feature branch](https://github.com/kapasainitishreddy/specs/tree/feat/specs-native-field-guide-20261121/lens-native). `npm run lens:deps` restores official Git LFS assets locally; `npm run test:lens` verifies guide logic on Node 22+.

The local Lens compiled and ran the five-step training flow in Lens Studio 5.25 Interactive Preview. See the [Preview acceptance record](devpost/NATIVE_LEAF_TEST_PLAN.md) for results. The [submission checklist](devpost/ACCEPTANCE_CHECKLIST.md) tracks the approved Devpost plan, clean-checkout verification, and demo video.
