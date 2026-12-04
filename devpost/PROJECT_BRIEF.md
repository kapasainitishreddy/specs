# SPECS Field Guide · Full project brief

SPECS helps people finish a task, make sense of what they see, and remember details they will need later. Each interaction starts with a choice, shows one useful cue, and gives the user a way to confirm the result. The Lens uses short instructions, large pinch targets, and Atkinson Hyperlegible Next text.

Ariadne’s Thread uses the myth’s gold thread to reveal the route of a slipped bicycle chain. SPECS Home applies the same glance-and-confirm interaction to groceries, laundry, and saved locations. The [approved plan-lens brief](design-brief.md) describes the spatial design. The [judging walkthrough](SUBMISSION.md) explains how to run the submission.

## Native SPECS Lens

| Feature | What you can do | What the prototype uses |
| --- | --- | --- |
| Scan Bike | Request a scan and see a bicycle result, then choose where to begin the guide. | The standard Preview uses a bundled bike photo. A separate editor run detected a real bike in recorded footage. Headset recognition needs a device-compatible model and hardware testing. |
| Ariadne’s Thread | Follow and confirm five checks on the 3D training bike. The gold cue stays with the modeled drivetrain as you move. You can go back, stop, review, or reset. | The virtual bike and photo annotations are authored. Physical chain alignment and real-repair verification remain open. |
| Bike Practice | Identify the derailleur and decide when to stop for a simulated jam. An incorrect choice gives a hint and a retry. | Two interactive exercises on the training rig. |
| Home · groceries and fridge | Mark a preset item such as milk low, bought, or stocked. | The wearer updates the list. The video uses fridge footage as context. |
| Home · laundry timers | Choose a washer or dryer and a duration. Check the deadline and finish the timer when you handle the load. | Timers use manual input. The browser companion can export a calendar alert. |
| Home · Remember | Save where you left your glasses and recall the saved spot. | The Lens uses preset places. The browser supports custom items and places. |
| Everyday · laundry practice | Follow a three-step laundry preparation lesson. | A guided exercise with user-confirmed progress. |
| Nature journal | Confirm a dog or flower sighting and review or clear the counts. | The user chooses a category. The counts stay local. |
| Play | Match shapes in a three-round pattern game. | An original visual matching activity. |
| Inspect | Review a sample issue and log a visible condition, such as a loose cover. | A local observation in a training example. |
| Quiet | Start a grounding or breathing exercise, finish it, or dismiss a sample wearable prompt. | The prompt uses simulated input. Sessions are temporary. |
| Privacy and controls | Use large pinch targets and see how the Lens handles activity data. | Home, inspection and sightings stay local by default. The bike scan begins on request and does not save frames. Preview uses mouse clicks to simulate pinches. |

## Browser and phone companion

- **Communicate** offers a phrase board, speech output, and captions in supported browsers. It includes a request for a qualified ASL interpreter.
- **Repair** offers bicycle-chain and flat-tire checklists. The flat-tire guide starts with a parking check. A safe self-reported location opens the ordered checklist. A location near traffic or an uncertain answer stops the checklist and shows roadside help. [AAA roadside guidance](https://cluballiance.aaa.com/the-extra-mile/prepare/car/how-to-change-a-tire)
- **Everyday** offers laundry sorting and a kitchen reset. SPECS Home adds custom groceries, saved places, washer and dryer timers, and calendar export.
- **Companion** offers dog and cat care routines.
- **Inspect** keeps a timestamped evidence log with deletion and JSON export.
- **Learn** includes RIPPLE for flood scenarios, ECHOCASE for evidence timelines, and SPECTRA for push and friction.
- **Camera and AI** lets users open the camera or choose a photo. An optional server-side model analyzes an image on explicit request after setup.
- **Home pairing** shares groceries, timers, and saved places using a private link on a configured server. Lens pairing uses a trusted HTTPS origin.

Start the browser companion with `npm run dev` from the repository root. Open the native Lens through the [Lens Studio project](../lens-native/SPECSFieldGuide.esproj).

## Ideas still to build

| Idea | What it would do | Work needed |
| --- | --- | --- |
| Repair and inspection in the real world | Place a cue next to a physical bicycle, stationary car, or job site item. Help organize maintenance such as checking a plug or documenting an issue. | Verify device vision and alignment. Give each task a bounded, confirmed checklist and a safe stop. |
| Finding lost glasses and restocking | Recover the last place the wearer set something down or detect items running low. | Build automatic sensing and permission controls. Today the saved locations and inventory are manual. |
| Flowers, birds, and a discovery game | Identify a flower or bird on request, or collect an original discovery card from a voluntary nature or pet sighting. | Add identification, user confirmation, and private records. Avoid identifying or following people, individual pets, or their locations without consent. |
| Ring, watch, and quiet reminders | Use a deliberate gesture or an optional wearable signal to request a gentle check-in. | Pair and test supported hardware. Heart rate and stress signals would be opt-in and would not diagnose anxiety, depression, or panic attacks. |
| Walking steps, maps, and air quality | Show walking progress, nearby places, and local air-quality readings on request. | Add compatible motion, mapping, and air-quality data sources and validate permissions and reading timestamps. |
| More camera and AI help | Give a short explanation of an object the wearer chooses. | Validate a Lens-side integration and provide a manual fallback when the result is uncertain. |

## Submission evidence

The 2:01 video opens with groceries, laundry timers, and a saved spot for glasses. It then shows real-bike video input in Lens Studio Preview, the 3D chain lesson, the Nature journal, Play, laundry practice, Inspect, Quiet, and Privacy. The final section is labeled Browser Companion and shows both outcomes of the flat-tire guide, kitchen and pet-care checklists, and interactive learning. The clean checkout restored the official packages and passed 70 automated tests. See the [Preview acceptance notes](NATIVE_LEAF_TEST_PLAN.md) and [vision notes](VISION_DEMO.md) for editor results and remaining hardware checks.
