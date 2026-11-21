# LEAF & Preview acceptance plan (NOT executed)

This is a test plan, not a report. Run through the official CLAD LEAF tools after the native scene is fully wired, and retain logs with exact tool/version information.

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
