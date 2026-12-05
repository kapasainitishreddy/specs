/** Compile-only shims; NOT Lens Studio's real SDK types. */
declare function component(ctor: Function): any;
declare function input(target: object, name: string): void;
declare function allowUndefined(target: object, name: string): void;
interface SceneEvent { bind(fn: () => void): void; }
declare class BaseScriptComponent { createEvent(type: string): SceneEvent; getSceneObject(): SceneObject; }
declare class SceneObject {
  name: string;
  enabled: boolean;
  readonly isBeingDestroyed: boolean;
  setParent(parent: SceneObject): void;
  getTransform(): Transform;
  createComponent(type: 'Component.Text'): Text;
  createComponent(type: 'Component.RenderMeshVisual'): RenderMeshVisual;
  createComponent(type: string): unknown;
  destroy(): void;
}
declare class Transform { setLocalPosition(value: vec3): void; }
declare class vec2 { constructor(x: number, y: number); }
declare class vec3 { constructor(x: number,y: number,z: number); }
declare class Rect { static create(left: number,right: number,bottom: number,top: number): Rect; }
declare class vec4 { constructor(x: number, y: number, z: number, w: number); }
declare enum HorizontalOverflow { Wrap }
declare enum VerticalOverflow { Shrink }
declare class Font {}
declare class Text {
  font: Font;
  text: string;
  size: number;
  layoutRect: Rect;
  horizontalOverflow: HorizontalOverflow;
  verticalOverflow: VerticalOverflow;
  textFill: { color: vec4 };
}
declare class Material {
  clone(): Material;
  mainPass: { baseColor: vec4; roughness: number };
}
declare enum MeshTopology { Triangles }
declare enum MeshIndexType { UInt16 }
declare class RenderMesh {}
declare class RenderMeshVisual { mesh: RenderMesh; mainMaterial: Material; }
declare class MeshBuilder {
  constructor(attributes: Array<{ name: string; components: number }>);
  topology: MeshTopology;
  indexType: MeshIndexType;
  appendVerticesInterleaved(vertices: number[]): void;
  appendIndices(indices: number[]): void;
  isValid(): boolean;
  getMesh(): RenderMesh;
  updateMesh(): void;
}
declare function requireAsset(path: string): unknown;
declare const global: {
  scene: { createSceneObject(name: string): SceneObject };
  persistentStorageSystem: { store: { getString(key: string): string; putString(key: string, value: string): void } };
};
declare function print(message: string): void;
declare function getTime(): number;
declare module 'InteractionKit.lspkg/Components/Interaction/Interactable/Interactable' {
  export class Interactable { onInteractorTriggerStart: {add(fn: () => void): (() => void)|void}; }
}
declare module 'UIKit.lspkg/Scripts/Components/Button/Button' {
  export class Button {
    static getTypeName(): string;
    setVariant(variant: { theme: 'System3'; shape: 'Rectangle'; style: 'Primary' | 'Secondary' }): void;
    size: vec3;
    initialize(): boolean;
    onTriggerUp: { add(fn: () => void): (() => void) | void };
  }
}
declare module 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes' {
  export enum FlexDirection { Row, Column }
  export enum FlexAlign { Center }
  export enum FlexJustify { Start, Center }
}
declare module 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem' {
  export class FlexItem {
    static getTypeName(): string;
    overrideWidth: number;
    overrideHeight: number;
    flexShrink: number;
  }
}
declare module 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout' {
  import { FlexAlign, FlexDirection, FlexJustify } from 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes';
  export class FlexLayout {
    static getTypeName(): string;
    direction: FlexDirection;
    width: number;
    height: number;
    alignItems: FlexAlign;
    justifyContent: FlexJustify;
    columnGap: number;
    refreshChildren(): void;
  }
}
declare module 'UIKit.lspkg/Scripts/Utility/CanvasController' {
  export class CanvasController { constructor(owner: SceneObject); ensure(size: vec2): unknown; }
}
declare module 'UIKit.lspkg/Scripts/Utility/SceneUtilities' {
  export function createChildSceneObjectWithParentLayer(name: string, parent: SceneObject): SceneObject;
}
declare module 'UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle' {
  export class RoundedRectangle {
    static getTypeName(): string;
    size: vec2;
    cornerRadius: number;
    backgroundColor: vec4;
  }
}
