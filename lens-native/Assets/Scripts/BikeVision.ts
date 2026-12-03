import { findBicycle, type BikeDetection, type ImagePoint } from './BikeVisionCore';
import { draw, ring } from './TrainingRig';
import type { Step } from './GuideEngine';

type Part = Step['anchor'];
type ScanProvider = { model?: MLAsset; editorCamera: boolean; font: Font };
const SIDE = 416;
const GRIDS = [52, 26, 13];
const WIDTH = 31;
const HEIGHT = 23.25;
const PART_POINTS: Record<Part, ImagePoint> = {
  wheel: { x: 0.22, y: 0.65 }, chain: { x: 0.72, y: 0.18 },
  derailleur: { x: 0.56, y: 0.60 }, sprocket: { x: 0.4, y: 0.31 },
  crank: { x: 0.52, y: 0.63 }
};

function textureMaterial(texture: Texture): Material {
  const material = (requireAsset('InteractionKit.lspkg/Assets/Materials/SimplePBRMaterial.mat') as Material).clone();
  material.mainPass.baseColor = new vec4(1, 1, 1, 1);
  material.mainPass.baseTex = texture;
  material.mainPass.roughness = 1;
  return material;
}

export class BikeVision {
  readonly sample: boolean;
  private readonly root: SceneObject;
  private readonly photo: RenderMeshVisual | null;
  private readonly sampleTexture: Texture | null;
  private readonly detailTexture: Texture | null;
  private readonly material: Material;
  private box: SceneObject | null = null;
  private worldPin: SceneObject | null = null;
  private worldCaption: Text | null = null;
  private reticle: SceneObject | null = null;
  private marker: SceneObject | null = null;
  private route: SceneObject | null = null;
  private model: MLComponent | null = null;
  private cameraTexture: Texture | null = null;
  private removeFrame: (() => void) | null = null;
  private depth: HitTestSession | null = null;
  private timedWork: DelayedCallbackEvent;
  private onTimeout: (() => void) | null = null;
  private readonly owner: ScriptComponent;
  private readonly font: Font;
  private generation = 0;

  constructor(owner: ScriptComponent, station: SceneObject, settings: ScanProvider) {
    this.owner = owner;
    this.font = settings.font;
    this.sample = global.deviceInfoSystem.isEditor() && !settings.editorCamera;
    this.root = global.scene.createSceneObject('Bike vision overlay');
    this.root.setParent(station);
    this.root.getTransform().setLocalPosition(new vec3(-15, 1, 0));
    this.material = (requireAsset('InteractionKit.lspkg/Assets/Materials/SimplePBRMaterial.mat') as Material).clone();
    this.material.mainPass.baseColor = new vec4(1, 0.73, 0.14, 1);
    this.timedWork = owner.createEvent('DelayedCallbackEvent');
    this.timedWork.bind(() => this.onTimeout?.());
    this.sampleTexture = this.sample ? requireAsset('../Vision/Training Bicycle.jpg') as Texture : null;
    this.detailTexture = this.sample ? requireAsset('../Vision/Drivetrain Sample.jpg') as Texture : null;
    this.photo = this.sampleTexture ? this.createPhoto(this.sampleTexture) : null;
    if (this.sample || global.deviceInfoSystem.isEditor() || settings.model) {
      this.model = this.root.createComponent('Component.MLComponent');
      this.model.model = global.deviceInfoSystem.isEditor()
        ? requireAsset('../Vision/YOLOX Nano.onnx') as MLAsset
        : settings.model!;
      if (global.deviceInfoSystem.isEditor()) this.model.inferenceMode = MachineLearning.InferenceMode.CPU;
      this.model.autoRun = false;
    }
  }

  private createPhoto(texture: Texture): RenderMeshVisual {
    const builder = new MeshBuilder([
      { name: 'position', components: 3 }, { name: 'normal', components: 3 }, { name: 'texture0', components: 2 }
    ]);
    const w = WIDTH / 2;
    const h = HEIGHT / 2;
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;
    builder.appendVerticesInterleaved([
      -w, -h, 0, 0, 0, 1, 0, 0, w, -h, 0, 0, 0, 1, 1, 0,
       w,  h, 0, 0, 0, 1, 1, 1, -w, h, 0, 0, 0, 1, 0, 1
    ]);
    builder.appendIndices([0, 1, 2, 0, 2, 3]);
    const visual = this.root.createComponent('Component.RenderMeshVisual');
    visual.mesh = builder.getMesh();
    visual.mainMaterial = textureMaterial(texture);
    builder.updateMesh();
    return visual;
  }

  scan(onResult: (result: BikeDetection | null, error?: string) => void): void {
    const model = this.model;
    if (!model) { onResult(null, 'Live camera model is unavailable on this build.'); return; }
    const generation = ++this.generation;
    const report = (result: BikeDetection | null, error?: string) => {
      if (generation !== this.generation) return;
      this.generation++;
      this.timedWork.cancel();
      this.detachCamera();
      onResult(result, error);
    };
    this.onTimeout = () => {
      print('[Bike Vision] Scan timeout; model state ' + model.state);
      report(null, 'Scan timed out. Hold the bike in view and retry.');
    };
    this.timedWork.reset(20);
    const infer = (texture: Texture) => {
      if (generation !== this.generation) return;
      try {
        const input = MachineLearning.createInputBuilder().setName('images').setShape(new vec3(SIDE, SIDE, 3))
          .setInputTexture(texture).setTransformer(MachineLearning.createTransformerBuilder().setStretch(true).build()).build();
        const outputs = GRIDS.map(size => MachineLearning.createOutputBuilder().setName('grid_' + size)
          .setShape(new vec3(size, size, 85)).setOutputMode(MachineLearning.OutputMode.Data).build());
        model.onLoadingFailed = () => report(null, 'The bicycle model could not load.');
        model.onRunningFailed = () => report(null, 'The bicycle model could not process this frame.');
        model.buildAsync([input, ...outputs]).then(() => {
          if (generation !== this.generation) return;
          try {
            model.runImmediate(true);
            report(findBicycle(GRIDS.map(size => model.getOutput('grid_' + size).data)));
          } catch (error) {
            print('[Bike Vision] Inference failed: ' + error);
            report(null, 'Could not read the scan. Try again.');
          }
        }).catch(error => {
          print('[Bike Vision] Model load failed: ' + error);
          report(null, 'Could not load the bicycle scan.');
        });
      } catch (error) {
        print('[Bike Vision] Model load failed: ' + error);
        report(null, 'Could not load the bicycle scan.');
      }
    };
    if (this.sampleTexture) { infer(this.sampleTexture); return; }
    try {
      const module = require('LensStudio:CameraModule') as CameraModule;
      const request = CameraModule.createCameraRequest();
      request.cameraId = CameraModule.CameraId.Default_Color;
      request.imageSmallerDimension = SIDE;
      this.cameraTexture = module.requestCamera(request);
      const provider = this.cameraTexture.control as CameraTextureProvider;
      const callback = () => {
        this.detachFrameListener();
        if (this.cameraTexture) infer(this.cameraTexture);
      };
      const subscription = provider.onNewFrame.add(callback);
      this.removeFrame = () => provider.onNewFrame.remove(subscription);
    } catch (error) {
      print('[Bike Vision] Camera request failed: ' + error);
      report(null, 'Camera unavailable. Check SPECS permissions and retry.');
    }
  }

  private detachFrameListener(): void {
    this.removeFrame?.();
    this.removeFrame = null;
  }

  private detachCamera(): void {
    this.detachFrameListener();
    if (this.model && this.cameraTexture) this.model.destroy();
    if (this.cameraTexture) this.model = null;
    this.cameraTexture = null;
  }

  showDetection(box: BikeDetection): void {
    if (!this.sample) {
      const camera = this.getCamera();
      if (camera) {
        this.reticle = draw(camera.getSceneObject(), 'Aim at drivetrain', ring([0, 0], 1, 0.13), this.material, -65);
      }
      return;
    }
    this.box?.destroy();
    const left = (box.left - 0.5) * WIDTH;
    const right = (box.right - 0.5) * WIDTH;
    const top = (0.5 - box.top) * HEIGHT;
    const bottom = (0.5 - box.bottom) * HEIGHT;
    this.box = draw(this.root, 'Bicycle model detection bounds', [
      [[left, top], [right, top], 0.16], [[right, top], [right, bottom], 0.16],
      [[right, bottom], [left, bottom], 0.16], [[left, bottom], [left, top], 0.16]
    ], this.material, 0.4);
  }

  private getCamera(): Camera | null {
    const find = (object: SceneObject): Camera | null => {
      const own = object.getComponent('Component.Camera');
      if (own && own.getSceneObject().getComponent('Component.DeviceTracking')) return own;
      for (let i = 0; i < object.getChildrenCount(); i++) {
        const match = find(object.getChild(i));
        if (match) return match;
      }
      return null;
    };
    for (let i = 0; i < global.scene.getRootObjectsCount(); i++) {
      const match = find(global.scene.getRootObject(i));
      if (match) return match;
    }
    return null;
  }

  place(onPlaced: (success: boolean) => void): void {
    this.box?.destroy();
    this.box = null;
    if (this.sample) { onPlaced(true); return; }
    const camera = this.getCamera();
    if (!camera) { onPlaced(false); return; }
    try {
      const module = require('LensStudio:WorldQueryModule') as WorldQueryModule;
      this.depth = module.createHitTestSession();
      const depth = this.depth;
      const generation = ++this.generation;
      const aim = new vec2(0.5, 0.5);
      const start = camera.screenSpaceToWorldSpace(aim, 15);
      const end = camera.screenSpaceToWorldSpace(aim, 220);
      depth.start();
      const finish = (hit?: WorldQueryHitTestResult | null) => {
        if (generation !== this.generation) return;
        this.generation++;
        this.timedWork.cancel();
        depth.stop();
        this.depth = null;
        if (!hit) { onPlaced(false); return; }
        // Place a marker on the wearer-confirmed surface, facing the scan direction.
        this.reticle?.destroy();
        this.reticle = null;
        this.worldPin?.destroy();
        this.worldPin = draw(this.owner.getSceneObject(), 'Manually anchored drivetrain cue', ring([0, 0], 2.8, 0.32), this.material, 0);
        const transform = this.worldPin.getTransform();
        transform.setWorldPosition(vec3.lerp(hit.position, start, 0.035));
        transform.setWorldRotation(camera.getTransform().getWorldRotation());
        const caption = global.scene.createSceneObject('Repair instruction at drivetrain');
        caption.setParent(this.worldPin);
        caption.getTransform().setLocalPosition(new vec3(0, 8, 0.2));
        this.worldCaption = caption.createComponent('Component.Text');
        this.worldCaption.font = this.font;
        this.worldCaption.size = 61;
        this.worldCaption.layoutRect = Rect.create(-16, 16, -4, 4);
        this.worldCaption.horizontalOverflow = HorizontalOverflow.Wrap;
        this.worldCaption.verticalOverflow = VerticalOverflow.Shrink;
        this.worldCaption.textFill.color = new vec4(1, 0.86, 0.58, 1);
        onPlaced(true);
      };
      this.onTimeout = () => finish(null);
      this.timedWork.reset(2.5);
      depth.hitTest(start, end, finish);
    } catch (error) {
      print('[Bike Vision] Surface placement failed: ' + error);
      this.depth?.stop();
      this.depth = null;
      onPlaced(false);
    }
  }

  showPart(part: Part | null, showRoute: boolean, title: string, instruction: string): void {
    if (this.worldPin) this.worldPin.enabled = part !== null;
    if (this.worldCaption) this.worldCaption.text = title + '\n' + instruction;
    if (!this.photo) return;
    this.marker?.destroy();
    this.route?.destroy();
    this.marker = this.route = null;
    if (!part) return;
    const isDetail = part !== 'wheel' && part !== 'crank';
    const texture = isDetail ? this.detailTexture : this.sampleTexture;
    if (texture) this.photo.mainMaterial = textureMaterial(texture);
    const xy = ({x, y}: ImagePoint): [number,number] => [(x - 0.5) * WIDTH, (0.5 - y) * HEIGHT];
    this.marker = draw(this.root, 'Photo cue: ' + part, ring(xy(PART_POINTS[part]), 1.15, 0.22), this.material, 0.44);
    if (showRoute) {
      const points = [{ x: 0.46, y: 0.16 }, { x: 0.59, y: 0.25 },
        { x: 0.71, y: 0.19 }, { x: 0.84, y: 0.1 }, { x: 0.97, y: 0.015 }].map(xy);
      this.route = draw(this.root, 'Ariadne thread on drivetrain sample',
        points.slice(1).map((point, i) => [points[i], point, 0.24]), this.material, 0.48);
    }
  }

  destroy(): void {
    this.generation++;
    this.detachCamera();
    this.depth?.stop();
    this.timedWork.cancel();
    this.owner.removeEvent(this.timedWork);
    this.reticle?.destroy();
    this.worldPin?.destroy();
    this.root.destroy();
  }
}
