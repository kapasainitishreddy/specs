/** Compile-only shims; NOT Lens Studio's real SDK types. */
declare function component(ctor: Function): any;
declare function input(target: object, name: string): void;
declare function allowUndefined(target: object, name: string): void;
interface SceneEvent { bind(fn: () => void): void; }
declare class BaseScriptComponent { createEvent(type: string): SceneEvent; getSceneObject(): SceneObject; }
declare class SceneObject { enabled: boolean; readonly isBeingDestroyed: boolean; setParent(parent: SceneObject): void; getTransform(): Transform; createComponent(type: 'Component.Text'): Text; destroy(): void; }
declare class Transform { setLocalPosition(value: vec3): void; }
declare class vec3 { constructor(x: number,y: number,z: number); }
declare class Rect { static create(left: number,right: number,bottom: number,top: number): Rect; }
declare class Text { text: string; size: number; layoutRect: Rect; depthTest: boolean; }
declare const global: {scene: { createSceneObject(name: string): SceneObject }};
declare function print(message: string): void;
declare module 'InteractionKit.lspkg/Components/Interaction/Interactable/Interactable' {
  export class Interactable { onInteractorTriggerStart: {add(fn: () => void): (() => void)|void}; }
}
