# Learn AR with SPECS submission checklist

**Deadline: December 7, 2026 at 5 p.m. Eastern.** [Official rules](https://learn-specs.devpost.com/rules)

## Project and build

- [x] Native project foundation created during the submission window. See [native project setup and Snap asset provenance](../lens-native/README.md).
- [x] Basic native source includes the training rig, part highlights and UI Kit controls.
- [x] Compiled and saved the earlier Lens revision in Lens Studio 5.25. Verified the five-step lesson, confirmation gate, Back, Stop, review, completion and Reset in Interactive Preview with simulated pinches. [Preview acceptance record](NATIVE_LEAF_TEST_PLAN.md)
- [x] Compiled the expanded Lens and verified all six supporting modes in SPECS 27 Interactive Preview. Returning to the bicycle lesson still opens step 1 and preserves its confirmation gate. [Expanded Preview run](NATIVE_LEAF_TEST_PLAN.md#expanded-lens-interactive-preview-run-on-december-1-2026)
- [x] Compiled Ariadne’s Thread in Lens Studio and played all five checks through review and completion using simulated pinches. Verified the gold route appears at reseating and clears when leaving the step.
- [ ] Run Devpost’s `plan-lens` interview from the `lens-native/` project folder with Lens Studio, the MCP connection, and CLAD available. Review and approve the generated brief, then include it at repository-root `devpost/design-brief.md`. [Organizer setup guide](https://learn-specs.devpost.com/resources) · [Official planning skill](https://github.com/challengepost/learn-specs/blob/main/skills/plan-lens/SKILL.md)
- [ ] Use CLAD through the Lens Studio MCP to finish and save the submission revision from the approved brief. [Build handoff](../lens-native/CLAD_HANDOFF.md)
- [x] Restored the pinned Snap assets into a clean export of the Git revision with `npm run lens:deps`. All 58 tests, the syntax check and the browser build passed there.
- [x] Opened the clean export in Lens Studio 5.25, confirmed the SPECS 27 Interactive Preview target, and observed the Field Guide initialize after native compilation.
- [ ] Rerun the [bicycle acceptance cases](NATIVE_LEAF_TEST_PLAN.md) on the submission revision. Record the Preview and LEAF results separately.

## Preview checks for the expanded Lens

Keep the five-step bicycle lesson as the main demo. Include a supporting mode in the recording after its interaction is observed on the same revision.

| Mode | What to verify in Preview |
| --- | --- |
| Bike | The highlight stays with the relevant part when the viewpoint shifts. Next waits for manual confirmation. The gold thread appears on the authored chain at reseating and clears when that step ends. Back, Stop, review, completion, and Reset behave as shown. |
| Bike practice | An incorrect part answer leaves the derailleur highlighted and gives a hint. The jam scenario clearly says it is simulated. An unsafe choice keeps the jam open. Stop & Check finishes the challenge. Replay and Exit return to the expected states. |
| Inspect | The authored training issue is labeled as an example. A person can record and review the finding. |
| Everyday | The learner can start the authored task, follow the steps, and finish or exit. |
| Nature | A dog or flower sighting requires manual confirmation. The journal shows category counts, and the clear action behaves as described in the Lens. |
| Play | Original shapes or patterns appear, a correct match earns progress, and play can conclude. |
| Quiet | Manual entry offers a quiet moment and an immediate exit. If the demo shows a wearable prompt, it is visibly labeled as simulated and can be dismissed. |
| Privacy | Source information matches what each mode does. Verify the Lens uses local activity data, with camera and microphone capture off. |

Wearable integration, live camera or AI recognition, and medical inference are outside the submission demo. Use manual actions and labeled examples in any footage or claims.

## Submission fields

- **Project name** — SPECS Field Guide · Ariadne’s Thread
- **Short description** — Which part is the derailleur? How does the chain sit? SPECS Field Guide lets beginners rehearse a slipped-chain repair on a virtual bicycle rig. The Lens highlights one part at a time and draws a gold thread along the model’s chain route at the moment it matters. The learner confirms each check, reviews their progress, and can stop or reset at any time during practice.
- **Repository** — Provide a judge-accessible GitHub, GitLab, or Bitbucket URL for the exact revision containing the Lens Studio project and skill-generated planning document. For a private GitHub or GitLab repo, grant both organizer accounts access as directed in the rules. [Repository requirements](https://learn-specs.devpost.com/rules)
- **Demo video** — Provide a public YouTube URL for a video under three minutes that shows the actual Lens running in Lens Studio Preview. [Capture script](DEMO_SCRIPT.md)

## Before submitting

- [ ] Disclose the Snap Base Template, official packages, and any other pre-existing code or assets used by the Lens. The browser prototype is a separate project. [Native project provenance](../lens-native/README.md)
- [x] The GitHub revision excludes local editor MCP configuration and test helper packages.
- [x] Verified anonymous access to the Lens project and approved planning brief on the [public submission branch](https://github.com/kapasainitishreddy/specs/tree/feat/specs-native-field-guide-20261121).
- [ ] Open the public video while signed out. Check that controls and source labels are readable, the complete bicycle flow is visible, and each claim matches the recorded behavior.
- [ ] Enter the English description, repository URL, and video URL in Devpost and submit before the deadline. [Devpost event page](https://learn-specs.devpost.com/)

## Judging rubric

Eligible entries are scored on four equally weighted criteria. Design is the first tiebreaker. [Official judging criteria](https://learn-specs.devpost.com/rules)

| Criterion | Proof to show |
| --- | --- |
| Design | Follow one scene from introduction to completion. Show the readable card beside its part and an immediate stop action. |
| Technical implementation | Show the native SPECS target, actual pinch controls, a blocked early Next, and a route bound to the rig that updates with the check state. Document CLAD, editor, MCP and test results. |
| Innovation | Show that the thread in Ariadne’s story also draws the physical relationship a beginner needs to understand. |
| Presentation | Open with the problem, show the actual Preview flow at a readable size, and finish on the learner’s result. |

[Prior winners, studies and other glasses events](HACKATHON_RESEARCH.md)
