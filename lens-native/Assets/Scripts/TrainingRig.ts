import type { Step } from './GuideEngine';

type Part = Step['anchor'];
type Point = [number, number];
type Stroke = [Point, Point, number];

const REAR: Point = [-8, 1];
const CRANK: Point = [8, -1];
const CHAIN_ROUTE: Point[] = [[-8, 3.7], [8, 3.7], [11.5, 1.8], [12.1, -1], [10.8, -4],
  [8, -5.2], [-6, -6.6], [-10.5, 0], [-8, 3.7]];
const ANCHORS: Record<Part, { center: Point; radius: number }> = {
  wheel: { center: [-14, 7], radius: 2.2 },
  chain: { center: [0, 3.7], radius: 2.2 },
  derailleur: { center: [-6, -5], radius: 2.5 },
  sprocket: { center: REAR, radius: 4 },
  crank: { center: CRANK, radius: 5 }
};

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

export function createTrainingRig(parent: SceneObject): { markers: Record<Part, SceneObject>; chainRoute: SceneObject } {
  const rig = global.scene.createSceneObject('Bicycle training rig');
  rig.setParent(parent);
  rig.getTransform().setLocalPosition(new vec3(-15, 1, 0));

  const base = requireAsset('InteractionKit.lspkg/Assets/Materials/SimplePBRMaterial.mat') as Material;
  const material = (r: number, g: number, b: number): Material => {
    const copy = base.clone();
    copy.mainPass.baseColor = new vec4(r, g, b, 1);
    copy.mainPass.roughness = 0.8;
    return copy;
  };
  const frame = material(0.32, 0.54, 0.66);
  const steel = material(0.69, 0.81, 0.85);
  const accent = material(1, 0.75, 0.22);

  const spokes: Stroke[] = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4;
    return [REAR, [REAR[0] + 8 * Math.cos(angle), REAR[1] + 8 * Math.sin(angle)], 0.18];
  });
  draw(rig, 'Rear wheel and trainer stand', [
    ...ring(REAR, 8, 0.75), ...spokes,
    [REAR, [-12, -9], 0.62], [[-12, -9], [1, -9], 0.62],
    [REAR, [4, 8], 0.66], [[4, 8], CRANK, 0.66], [CRANK, REAR, 0.65]
  ], frame, 0);
  const chainStrokes = CHAIN_ROUTE.slice(1).map((point, i): Stroke => [CHAIN_ROUTE[i], point, 0.58]);
  draw(rig, 'Chain and derailleur', [
    ...chainStrokes,
    [[-8, -1], [-6, -5], 1.05], ...ring([-6, -5], 1.3, 0.48)
  ], steel, 1);
  draw(rig, 'Sprocket and crank', [
    ...ring(REAR, 2.8, 0.73), ...ring(CRANK, 4.1, 0.65),
    [CRANK, [10.7, -3.3], 0.85], [[9.8, -3.3], [12.3, -3.3], 0.58]
  ], steel, 1.2);

  const highlight = (part: Part): SceneObject => {
    const { center, radius } = ANCHORS[part];
    const marker = draw(rig, `Highlight: ${part}`, ring(center, radius, 0.43), accent, 2.1);
    marker.enabled = false;
    return marker;
  };
  const chainRoute = draw(rig, 'Ariadne thread: chain route', chainStrokes, accent, 2.2);
  chainRoute.enabled = false;
  const markers = {
    wheel: highlight('wheel'),
    chain: highlight('chain'),
    derailleur: highlight('derailleur'),
    sprocket: highlight('sprocket'),
    crank: highlight('crank')
  };
  return { markers, chainRoute };
}
