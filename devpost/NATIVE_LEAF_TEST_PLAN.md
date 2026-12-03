# LEAF and Preview acceptance

## Ariadne’s Thread in Interactive Preview on December 3, 2026

Lens Studio 5.25.0.26111423 compiled the revision and initialized the training station in the visible SPECS 27 Interactive Preview. The official Lens Studio MCP drove simulated right-hand pinches and checked the live scene.

| Check | Observed result |
| --- | --- |
| Start and try Next early | Step 1 opened and Next waited for confirmation. |
| Reach reseating | The first three Confirm and Next pairs reached step 4. The gold route rendered on the authored bicycle chain. |
| Finish the lesson | Step 5 hid the route. The last confirmation opened review and a separate Next opened completion with 5/5 checks. |
| Reset | The intro returned with 0/5 confirmations and the route still hidden. |

[Gold route in Preview](../lens-native/evidence/preview-ariadne-route.jpg) · [Completion in Preview](../lens-native/evidence/preview-ariadne-complete.jpg)

The test suite passed 58 tests across the browser and native logic. Automated tests cover route clearing on Back and Stop. The optional second Preview run timed out before repeating those actions. This run used MCP-simulated input. A standalone LEAF scenario remains pending.

### Clean project check

A clean export of the Git index restored all five pinned Snap assets via `npm run lens:deps`. The 58 tests, syntax check and browser build passed from that export. Lens Studio MCP confirmed the exact clean project path and the SPECS 27 Interactive Preview target. Native compilation succeeded and Preview 1 logged that the training station initialized. The clean project check covered startup. The lesson walkthrough above used the development copy.

## Readability update

Lens Studio compiled and saved the typography update. In SPECS 27 Interactive Preview, the welcome and Quiet text used Atkinson Hyperlegible Next, and the mode panel appeared 115 cm ahead. All mode controls were visible. The Play screen kept its shape glyphs, and a correct match advanced to round 2. The translucent buttons can still pick up detail from busy backgrounds. Wearer comfort and visibility on physical SPECS remain untested.

[Updated mode menu](../lens-native/evidence/preview-readable-modes.jpg) · [Updated Quiet screen](../lens-native/evidence/preview-readable-quiet.jpg)

## Expanded Lens Interactive Preview run on December 1, 2026

The official Lens Studio MCP confirmed the open project on Lens Studio 5.25.0.26111423. The native compiler completed and the Field Guide initialized in the visible SPECS 27 Interactive Preview. The mode controls were exercised via simulated pinches on the enabled buttons.

| Mode | Observed result |
|---|---|
| More Modes | Opened Field Guide with Inspect, Everyday, Nature, Play, Quiet, Privacy, and Bike lesson controls. |
| Quiet | A manual break opened the grounding view and Done returned to the menu. Sending the explicit sample event opened “Want a quiet moment?” with a simulated wearable label. Later dismissed it. |
| Privacy | Disclosed the use of local issue categories and sighting counts, and that Quiet sessions are temporary. |
| Inspect | Selecting a loose cover opened review. Saving recorded the category in the local training checklist. |
| Everyday | Finished all three laundry preparation steps and reached Laundry ready. |
| Nature | Confirmed a test dog sighting, saw the count change from zero to one, then cleared the test counts through the confirmation screen. |
| Play | Matched all three patterns and reached All cards matched. |
| Return to Bike lesson | Start opened step 1. Next waited for confirmation. Confirm and Next reached step 2 with 1/5 checks confirmed. |

[Mode menu](../lens-native/evidence/preview-field-modes.jpg) · [Simulated Quiet prompt](../lens-native/evidence/preview-quiet-sample.jpg) · [Pattern game completion](../lens-native/evidence/preview-field-patterns-complete.jpg) · [Bike regressed through step 2](../lens-native/evidence/preview-field-bike-step-2.jpg)

The expanded branch passed 57 Node.js tests. Physical ring and watch connectivity, live camera recognition, and a standalone LEAF scenario are outside this Preview run.

## Interactive Preview run on November 30, 2026

Lens Studio 5.25.0.26111423 compiled the project. The official Lens Studio MCP drove simulated pinches in the visible SPECS 27 Interactive Preview. Runtime queries and the Field Guide log verified the results.

| Action | Observed result |
|---|---|
| Open the Lens | Bicycle rig and Start Training rendered in the welcome state. |
| Start Training | Step 1 opened and the guide logged `START: OK`. |
| Choose Next before confirming | The guide stayed on step 1 and displayed “Confirm this check before continuing.” |
| Confirm and choose Next | The guide advanced to step 2. Pinching by the runtime button ID succeeded after one world-position test missed the button. |
| Confirm step 2 and choose Back | The guide returned to step 1 at 0/5. Back clears the confirmation for the reopened step and any later steps. |
| Stop and reset | Stop showed the halt message and left Reset as the only active guide control. Reset returned to welcome at 0/5 and stayed there. |
| Confirm the remaining steps | The guide reached review after the fifth confirmation. A separate Next opened Training Complete. |
| Reset after completion | The welcome state returned with Start Training enabled. |

Initial testing exposed a duplicate Next callback and a Reset press that also activated Start at the same position. Reset now has its own position, and each control filters repeat callbacks within 750 ms. After recompiling, the Back, Stop, completion and both Reset paths logged exactly 19 transitions for 19 simulated pinches. Mouse input and a standalone LEAF scenario run still need verification.

Screenshots from the visible Preview show [confirmed step 1](../lens-native/evidence/preview-step-1-confirmed.jpg), [step 2](../lens-native/evidence/preview-step-2.jpg), [completion](../lens-native/evidence/preview-training-complete.jpg), and the [welcome screen after the final reset](../lens-native/evidence/preview-after-reset.jpg).

## Acceptance cases

Use the official CLAD LEAF tools for the standalone scenario run and retain the results with the editor version.

| Case | Action | Expected behavior |
|---|---|---|
| 01 | Open Lens in Preview | No script/asset errors; neutral UI visible |
| 02 | Click/pinch START | First step opens; training bike appears |
| 03 | Click NEXT before confirmation | Step index stays zero; visible confirmation prompt |
| 04 | Click CONFIRM | User-confirmed indicator appears |
| 05 | Click NEXT | Second step appears and chain part highlights |
| 06 | Click BACK | Previous step appears; later confirmations invalidated |
| 07 | Click STOP | Safe halt message appears; no further progress |
| 08 | Click NEXT in STOP state | No progress; reset required |
| 09 | Click RESET | Fresh neutral state and progress 0/5 |
| 10 | Repeat all steps and confirm | Review then complete, without automatic verification claim |
| 11 | Use mouse/standard pinch on all controls | Interactive targets respond without custom gestures |
| 12 | Move the Preview viewpoint | Text and targets remain spatially legible and do not block the world |

Mark each case pass/fail/blocked with screenshot, log, version and issue number. Never translate unit-test passes into Preview passes.
