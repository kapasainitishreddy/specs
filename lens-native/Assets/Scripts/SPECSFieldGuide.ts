/**
 * SPECS Field Guide: native Lens Studio 5.25/SPECS controller.
 *
 * Uses the official InteractionKit package. Attach this component to a scene
 * object and connect the large SIK buttons in Lens Studio/CLAD. If Text inputs
 * are unset, it creates world-placed text as an editable fallback. It cannot
 * detect a bicycle or translate sign language; the start target is manual.
 */
import { Interactable } from 'InteractionKit.lspkg/Components/Interaction/Interactable/Interactable';
import { GuideEngine, getGuidePresentation } from './GuideEngine';

@component
export class SPECSFieldGuide extends BaseScriptComponent {
  @input @allowUndefined titleText: Text | undefined;
  @input @allowUndefined bodyText: Text | undefined;
  @input @allowUndefined footerText: Text | undefined;
  @input @allowUndefined statusText: Text | undefined;
  @input @allowUndefined startButton: Interactable | undefined;
  @input @allowUndefined nextButton: Interactable | undefined;
  @input @allowUndefined confirmButton: Interactable | undefined;
  @input @allowUndefined backButton: Interactable | undefined;
  @input @allowUndefined stopButton: Interactable | undefined;
  @input @allowUndefined resetButton: Interactable | undefined;
  @input @allowUndefined chainMarker: SceneObject | undefined;
  @input @allowUndefined derailleurMarker: SceneObject | undefined;
  @input @allowUndefined sprocketMarker: SceneObject | undefined;
  @input @allowUndefined crankMarker: SceneObject | undefined;
  @input @allowUndefined wheelMarker: SceneObject | undefined;
  @input enableLogs: boolean = true;

  private guide: GuideEngine = new GuideEngine();
  private unsubscribe: Array<() => void> = [];
  private created: SceneObject[] = [];

  onAwake(): void {
    this.createEvent('OnStartEvent').bind(() => this.initialize());
    this.createEvent('OnDestroyEvent').bind(() => this.dispose());
  }

  private initialize(): void {
    this.titleText = this.titleText || this.fallbackText('SPECS Title', 24, 190);
    this.bodyText = this.bodyText || this.fallbackText('SPECS Guidance', 8, 108);
    this.footerText = this.footerText || this.fallbackText('SPECS Confirmation', -13, 77);
    this.statusText = this.statusText || this.fallbackText('SPECS Status', -31, 60);

    this.bindTrigger(this.startButton, () => this.startManualTarget(), 'START');
    this.bindTrigger(this.nextButton, () => this.advance(), 'NEXT');
    this.bindTrigger(this.confirmButton, () => this.confirm(), 'CONFIRM');
    this.bindTrigger(this.backButton, () => this.back(), 'BACK');
    this.bindTrigger(this.stopButton, () => this.stop(), 'STOP');
    this.bindTrigger(this.resetButton, () => this.reset(), 'RESET');
    this.updateView();
    this.log('Native guide initialized; SIK button input wiring is required for preview interaction.');
  }

  private fallbackText(name: string, y: number, size: number): Text {
    const object = global.scene.createSceneObject(name);
    object.setParent(this.getSceneObject());
    object.getTransform().setLocalPosition(new vec3(0, y, -130));
    const text = object.createComponent('Component.Text');
    text.size = size;
    text.layoutRect = Rect.create(-35, 35, -13, 13);
    text.depthTest = false;
    this.created.push(object);
    return text;
  }

  private bindTrigger(interactable: Interactable | undefined, action: () => void, label: string): void {
    if (!interactable) {
      this.log(`${label} Interactable is not wired (scene/CLAD setup required).`);
      return;
    }
    // Interactable supports both hand-pinch and preview mouse through InteractionKit.
    const unsubscribe = interactable.onInteractorTriggerStart.add(() => action());
    if (typeof unsubscribe === 'function') this.unsubscribe.push(unsubscribe);
  }

  private updateView(): void {
    const presentation = getGuidePresentation(this.guide);
    if (this.titleText) this.titleText.text = presentation.title;
    if (this.bodyText) this.bodyText.text = presentation.body;
    if (this.footerText) this.footerText.text = presentation.footer;
    if (this.statusText) {
      const state = this.guide.getSnapshot();
      this.statusText.text = `${state.phase.toUpperCase()} · ${state.confirmed.length}/${this.guide.steps.length} confirmed · USER CONTROLLED · TRAINING ONLY`;
    }
    const markers: Record<string, SceneObject | undefined> = {
      chain: this.chainMarker, derailleur: this.derailleurMarker,
      sprocket: this.sprocketMarker, crank: this.crankMarker, wheel: this.wheelMarker
    };
    for (const key of Object.keys(markers)) {
      if (markers[key]) markers[key]!.enabled = presentation.target === key;
    }
  }

  private log(message: string): void {
    if (this.enableLogs) print(`[SPECS Field Guide] ${message}`);
  }

  private apply(label: string, result: { ok: boolean; reason?: string }): void {
    this.log(`${label}: ${result.ok ? 'OK' : `DENIED ${result.reason}`}`);
    this.updateView();
  }

  /** Public methods are callable from CLAD/LEAF harnesses and inspector wiring. */
  startManualTarget(): void { this.apply('START', this.guide.transition('start', { target: 'training-bicycle' })); }
  confirm(): void { this.apply('CONFIRM', this.guide.transition('confirm')); }
  advance(): void { this.apply('NEXT', this.guide.transition('next')); }
  back(): void { this.apply('BACK', this.guide.transition('back')); }
  stop(): void { this.apply('STOP', this.guide.transition('stop', { reason: 'Stopped by user. If any part looks unsafe, ask a qualified bicycle mechanic.' })); }
  reset(): void { this.apply('RESET', this.guide.transition('reset')); }

  private dispose(): void {
    for (const remove of this.unsubscribe) remove();
    this.unsubscribe = [];
    for (const object of this.created) {
      if (!object.isBeingDestroyed) object.destroy();
    }
    this.created = [];
  }
}
