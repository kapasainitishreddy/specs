# Ariadne's Thread — bike vision

On a fresh clone, run `npm run lens:deps` from the repository root. Open `lens-native/SPECSFieldGuide.esproj` in Lens Studio 5.25 and run SPECS 27 Preview. Select **Scan Bike**, wait for **Bicycle Found**, then select **Pin Drivetrain**. Use **Confirm** and **Next** for each of the five checks. Exit or stop when the bike cannot be worked on safely.

## What Preview exercises

The bundled YOLOX Nano model runs in SnapML on a photograph of a real bicycle and produces the displayed detection box. The scene switches to an annotated drivetrain photograph for the middle checks. These annotations explain the chain path and are authored for that photo. The Preview leaves the webcam off by default.

Select **Training** to work through the same checklist on a virtual 3D bicycle. Move the camera in Interactive Preview to inspect the bicycle from different angles. The gold cue changes with each step and stays on the actual wheel, chain, derailleur, sprockets, or crank as the viewpoint moves. Move closer to clear the instruction text from the view and step back to read it again. The reseating step highlights the chain and both sets of teeth together.

## Live SPECS 27 path

Live scan requests the RGB camera when the wearer selects **Scan Bike**. Following bicycle recognition, the wearer aims at their drivetrain and explicitly pins a nearby surface. A World Query depth hit places the repair cue beside that point. The Lens processes one scan and discards frames without storing or uploading them. The detector recognizes the bicycle class. Learners assess damage, alignment, and repair safety themselves.

The live path needs a **W8A8 Qualcomm DLC export** attached to the `bikeDeviceModel` controller input. Preserve raw RGB input `images` at 416 × 416 and outputs `grid_52`, `grid_26`, and `grid_13` with 85 channels. Snap documents that its developer team does the final conversion of a quantized TFLite model. The repository includes the Preview ONNX. The live path still needs hardware verification. Without the DLC the Lens reports that live scanning is unavailable and offers an exit to its other modes.

- [SnapML on SPECS](https://docs.lensstudio.com/develop/capabilities/snapml)
- [Camera Module](https://docs.lensstudio.com/develop/capabilities/ar/camera/camera-module)
- [World Query](https://docs.lensstudio.com/develop/capabilities/ar/world/world-query)

## Asset credits

- **City Bicycle.glb** comes from [Innerscene's City Bicycle](https://www.innerscene.com/tools/library/3d-parts/city-bicycle-58a2a324), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Training Bicycle.jpg** is a resized copy of [Bike-side.jpg by Martin Thoma](https://commons.wikimedia.org/wiki/File:Bike-side.jpg), dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Drivetrain Sample.jpg** is a resized copy of [Bici trek 6000.jpg by Jose.cfr](https://commons.wikimedia.org/wiki/File:Bici_trek_6000.jpg), distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- **YOLOX Nano.onnx** adapts the [official Megvii YOLOX Nano release](https://github.com/Megvii-BaseDetection/YOLOX/releases/tag/0.1.1rc0) under Apache 2.0. The adaptation reorders the first convolution's input weights and exposes three original feature grids through `lens-native/tools/adapt-bike-model.py`. See `lens-native/YOLOX-LICENSE.txt`.

## Devpost

For the video field, use a public YouTube link to a Lens Studio Preview recording. In the video description, identify the virtual bicycle as a 3D training model. If the recording includes the photo scan, identify it as a photo sample and include its credit above. The project/repository access and official generated design brief are separate submission requirements. See the [official rules](https://learn-specs.devpost.com/rules).
