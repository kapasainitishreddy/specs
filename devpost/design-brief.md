---
status: approved
---

# Design brief: Ariadne's Thread

## The one spatial moment

A beginner has stopped beside a stable bike with a slipped chain. They look down at the drivetrain, and Ariadne's gold thread shows the visible chain path as they locate the sprocket and chainring for the reseating step.

## Why it belongs on glasses

- Uses: shares the wearer's view in the live design, draws beside the drivetrain, and keeps the learner's eyes on the bike.
- Why it's better than the phone or laptop version: the learner can follow a cue next to the part it describes while keeping both hands available between short input gestures.

## Product or overlay

- Type: an overlay for a stationary bicycle.
- What the real version would sense: one view of a bicycle when the wearer chooses **Scan Bike**. The wearer then aims and confirms the drivetrain placement. The model recognizes the bicycle and the learner judges whether the parts are in safe condition.
- Stand-in for the preview: a labeled photograph of a real bicycle replaces the live camera view. SnapML genuinely detects the bicycle in the photo. **Pin Drivetrain** opens the guide. A separate labeled drivetrain photo has authored annotations for the steps that need a close-up.

## Where things live

- Where the user is looking during the main task: down toward the chain and rear sprocket, a little below eye level and beside the stationary bike.
- Bike photo and gold cue: the photo appears at the training station about 135 cm ahead. The gold cue is registered to points on the photo. In the live design a nearby surface hit places a cue at the point the wearer explicitly pins.
- Current check and controls: one readable instruction sits beside the part. Targets sit within the same field of view (default). Use light, clear text with Atkinson Hyperlegible Next.

## Hands and input

- Start: pinch **Scan Bike** while one stationary bicycle fills the view.
- Place: pinch **Pin Drivetrain** after lining up the drivetrain. In Preview the button uses the labeled photo sample.
- Guide: pinch **Confirm** after doing each check, then **Next**. **Back** revisits a question and **Stop** ends the guide. A mouse click acts as the pinch in Interactive Preview.
- Targets are big and highlight when aimed at.
- Voice: omitted. Every action has a button.

## When things show

- The bicycle box appears when the scan finds a bicycle in the sample and disappears after the learner pins the drivetrain.
- The step text and relevant cue update as the learner advances. The gold line appears only during reseating and clears when that step ends.
- The learner can stop at any check. Clear the active cue on stop or completion.
- If something needs attention out of view: none (default). Keep the cue and instructions in the area where the learner is working.

## Done criteria

Each one can be checked in Lens Studio's preview.

1. Select **Scan Bike** and see a detection box over the bicycle in the labeled photograph.
2. Select **Pin Drivetrain** and see the first safety check. Select **Next** before confirming and see the reminder with the same step still open.
3. Confirm the checks in order. On step four, see a gold cue trace the visible chain path in the drivetrain close-up. Advance and see the gold route clear.
4. Finish five confirmations and reach the completion screen. In a separate run, choose **Stop** and see the guide end.

## How this fits into SPECS

The [full SPECS project brief](PROJECT_BRIEF.md) covers the native Lens, browser companion, and use cases under consideration.

SPECS helps people observe, follow a few steps, and confirm what they did. Ariadne's Thread applies that loop to one repair task with a spatial cue the Preview can show clearly.

The Lens also includes Home and activity modes. Home supports grocery and fridge restocking lists, washer and dryer timers, and typed reminders about where things were left. Activity modes include laundry practice, manual dog and flower sightings, sample inspection, a pattern game, and a quiet check-in. The browser companion also has a stationary flat-tire checklist and kitchen and pet-care guides.

The demo opens with the bicycle lesson in SPECS Preview and then shows existing Home and field tools. Remember can save small details such as where the wearer left their glasses or keys. The Nature journal can count flowers or dogs the wearer chooses to log.

A future nature guide would let someone deliberately scan a flower for possible species matches or log a bird sighting and return to it later. Automatic species identification and a dedicated birdwatching workflow are planned. Finding glasses automatically, scanning a fridge, recognizing car parts or pets, and reading data from a ring or watch also remain future work.

## Out of scope

- Live camera and world-placement verification for the laptop submission.
- Automatic diagnosis of damage, repair certification, moving-bike use, and continuous capture.
- Construction, wearable tracking, and household tools are outside this submission's bicycle lesson.

## Risks and open questions

- The two Preview photos demonstrate the workflow. The drivetrain annotations come from the close-up image and do not identify parts on a new bike.
- The physical SPECS route needs a compatible SnapML device-format detector. World placement, outdoor readability, sustained comfort, and hand tracking need on-device testing.
- A jammed, bent, or damaged part can require a mechanic. The guide prompts the learner to stop and leaves the safety decision with them.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
