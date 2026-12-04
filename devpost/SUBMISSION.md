# Run SPECS Field Guide for judging

**Ariadne’s Thread** is the entry for Learn AR with SPECS. Open the native Lens from this branch. It uses the SPECS 27 Interactive Preview in Lens Studio 5.25 and can be tried on a laptop. The [full project brief](PROJECT_BRIEF.md) covers the Lens, browser companion, and planned features.

## Open the Lens

From this branch of the repository, run the following with Git LFS and Node.js 22 or later installed.

```bash
git lfs install
npm run lens:deps
```

Open [SPECSFieldGuide.esproj](../lens-native/SPECSFieldGuide.esproj) in Lens Studio 5.25 or later. Wait for the official Snap template packages to import. Choose SPECS 27 and Interactive Preview. The project starts at Ariadne’s Thread. The restored template assets are downloaded from the pinned official repository.

## Try the flows in the demo

1. Choose **Scan Bike**. The standard checkout analyzes a bundled bicycle photograph with the local SnapML model. After detection, **Pin Drivetrain** opens the photo-based guide. Use **Exit Scan** to return to training mode. The submission video also shows a separate editor test that fed recorded moving footage into Preview with the controller's **Scan From Preview Camera** input enabled. The recorded demo shows the model's actual detection result.
2. Choose **Training** to try the same lesson on the 3D bicycle. Click **Confirm** and **Next** for each check. Try **Next** before confirming to see the guide wait. On the reseating step, move the Preview viewpoint closer and watch the gold trace stay on the chain route. Step back to read the instructions. Complete all five checks or choose **Stop** and then **Reset**.
3. Choose **Home** to mark milk low, bought, or stocked, start a washer or dryer timer, and save a location for your glasses. The video uses sample household footage and scripted button inputs. Home stores the entries locally by default. The image of the room supplies context for the recording.
4. **More Modes** includes a manual dog and flower journal, a pattern game, a sample inspection, laundry practice, and a quiet check-in. The optional wearable prompt uses sample input.

5. For the companion section of the video, run `npm run dev` from the repository root and open `/index.html?guide=flat-tire`. Choose **Parked safely away from traffic** to check the ordered steps. Choose **Near traffic or unsure** after rechecking the location to see how the guide stops.

## Validation

The repository restored the five official template assets from a clean checkout. All 70 unit tests passed, including 39 for the native Lens. Lens Studio SPECS 27 Interactive Preview exercised all five training steps, viewpoint changes, completion, real bicycle video detection, and the Home workflows shown. The [Preview acceptance record](NATIVE_LEAF_TEST_PLAN.md) contains previous editor runs and manual steps. The [vision notes](VISION_DEMO.md) describe the test inputs, device model requirements, and third-party assets.

The camera scan is user-initiated. This entry demonstrates local model inference from recorded bike input and spatial cues on the virtual training rig. Live headset vision and physical drivetrain alignment remain unverified. The household clip is a demonstration of manual entries and timers. It uses a narrated, captioned screen recording with licensed backgrounds.
