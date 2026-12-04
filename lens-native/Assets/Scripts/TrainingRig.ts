import type { Step } from './GuideEngine';

type Part = Step['anchor'];
type Point = [number, number];
type Stroke = [Point, Point, number];

export function ring([x, y]: Point, radius: number, width: number, segments = 28): Stroke[] {
  const point = (i: number): Point => {
    const angle = i * 2 * Math.PI / segments;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  };
  return Array.from({ length: segments }, (_, i) => [point(i), point(i + 1), width]);
}

export function draw(parent: SceneObject, name: string, strokes: Stroke[], material: Material, z: number): SceneObject {
  const object = global.scene.createSceneObject(name);
  object.setParent(parent);
  object.getTransform().setLocalPosition(new vec3(0, 0, z));

  const builder = new MeshBuilder([
    { name: 'position', components: 3 },
    { name: 'normal', components: 3 },
    { name: 'texture0', components: 2 }
  ]);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;
  const vertices: number[] = [];
  const indices: number[] = [];

  for (const [[ax, ay], [bx, by], width] of strokes) {
    const length = Math.hypot(bx - ax, by - ay);
    const dx = (by - ay) * width / (2 * length);
    const dy = (ax - bx) * width / (2 * length);
    const start = vertices.length / 8;
    vertices.push(
      ax + dx, ay + dy, 0, 0, 0, 1, 0, 0,
      bx + dx, by + dy, 0, 0, 0, 1, 1, 0,
      bx - dx, by - dy, 0, 0, 0, 1, 1, 1,
      ax - dx, ay - dy, 0, 0, 0, 1, 0, 1
    );
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  builder.appendVerticesInterleaved(vertices);
  builder.appendIndices(indices);
  if (!builder.isValid()) throw new Error(`Invalid training rig mesh: ${name}`);
  const visual = object.createComponent('Component.RenderMeshVisual');
  visual.mesh = builder.getMesh();
  visual.mainMaterial = material;
  builder.updateMesh();
  return object;
}

export type TrainingRig = {
  root: SceneObject;
  show(part: Part | null, showChain: boolean): void;
};

function bikePart(name: string): Part | undefined {
  if (name === 'Chain') return 'chain';
  if (name === 'Rear derailleur') return 'derailleur';
  if (name.startsWith('Cassette sprocket')) return 'sprocket';
  if (name === '48 tooth chainring' || name.startsWith('Crank arm')) return 'crank';
  if (name === 'Rear tire' || name === 'Rear rim') return 'wheel';
  return undefined;
}

export function createTrainingRig(parent: SceneObject): TrainingRig {
  const root = global.scene.createSceneObject('Spatial bicycle trainer');
  root.setParent(parent);
  const transform = root.getTransform();
  transform.setLocalPosition(new vec3(-15, -11, 0));
  transform.setLocalScale(new vec3(0.22, 0.22, 0.22));
  transform.setLocalRotation(quat.angleAxis(-Math.PI / 2, vec3.up()));

  const prefab = requireAsset('../Vision/City Bicycle.glb') as ObjectPrefab;
  const bike = prefab.instantiate(root);
  const base = requireAsset('InteractionKit.lspkg/Assets/Materials/SimplePBRMaterial.mat') as Material;
  const material = (r: number, g: number, b: number) => {
    const next = base.clone();
    next.mainPass.baseColor = new vec4(r, g, b, 1);
    next.mainPass.roughness = 0.65;
    return next;
  };
  const frame = material(0.14, 0.63, 0.58);
  const metal = material(0.70, 0.78, 0.83);
  const rubber = material(0.11, 0.17, 0.20);
  const gold = material(1, 0.70, 0.15);
  const visuals: { part?: Part; visual: RenderMeshVisual; idle: Material }[] = [];

  const visit = (object: SceneObject) => {
    object.layer = parent.layer;
    const visual = object.getComponent('Component.RenderMeshVisual');
    if (visual) {
      const name = object.name;
      const idle = /frame|tube|stay|fork/i.test(name) ? frame
        : /tire|saddle|grip|pedal/i.test(name) ? rubber : metal;
      visuals.push({ part: bikePart(name), visual, idle });
      visual.mainMaterial = idle;
    }
    for (let i = 0; i < object.getChildrenCount(); i++) visit(object.getChild(i));
  };
  visit(bike);

  // Highlight the imported, world-space components themselves. When the viewer
  // moves, the gold parts keep the same pose as the rest of the bicycle.
  return {
    root,
    show(part, showChain) {
      for (const entry of visuals) {
        const highlighted = entry.part && (entry.part === part
          || (showChain && (entry.part === 'chain' || entry.part === 'crank' || entry.part === 'sprocket')));
        const next = highlighted ? gold : entry.idle;
        if (entry.visual.mainMaterial !== next) entry.visual.mainMaterial = next;
      }
    }
  };
}
