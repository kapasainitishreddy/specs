/**
 * SPECS Field Guide: native Lens Studio 5.25/SPECS controller.
 *
 * Creates a small training scene with UI Kit buttons. Inspector inputs can
 * replace individual controls, labels and markers for future scene edits.
 */
import { Interactable } from 'InteractionKit.lspkg/Components/Interaction/Interactable/Interactable';
import { Button } from 'UIKit.lspkg/Scripts/Components/Button/Button';
import { GuideEngine, getGuidePresentation, type GuidePhase, type GuideEvent, type Step } from './GuideEngine';
import { answerBikePractice, getPracticeCard, startBikePractice, type BikePractice, type PracticeControl } from './BikePractice';
import { createTrainingRig, type TrainingRig } from './TrainingRig';
import { BikeVision, findTrackedCamera } from './BikeVision';
import { FieldActivities, type FieldMode } from './FieldActivities';
import { FieldModesUI, type ModeCard } from './FieldModesUI';
import { HomeChecklist, type HomeTransport } from './HomeChecklist';
import { QuietCheckIn } from './QuietCheckIn';

const REPEAT_PRESS_INTERVAL_SECONDS = 0.75;
const LOCAL_FIELD_KEY = 'specs-field-guide.activities.v1';
const LOCAL_HOME_KEY = 'specs-field-guide.home.v1';
const CLOSE_UP_ENTER_CM = 100;
const CLOSE_UP_EXIT_CM = 113;
type FieldScreen = FieldMode | 'menu' | 'quiet' | 'privacy' | 'home';
type GuideControl = GuideEvent | PracticeControl | 'modes' | 'home' | 'scan' | 'place' | 'exit-scan';
type ScanStage = 'scanning' | 'found' | 'placing' | 'retry' | 'guide';

const VISIBLE_CONTROLS: Record<GuidePhase, GuideControl[]> = {
  choose: ['scan', 'start', 'modes', 'practice', 'home'],
  guide: ['back', 'confirm', 'next', 'stop'],
  review: ['back', 'next', 'stop'],
  complete: ['reset'],
  stopped: ['reset']
};

const PRACTICE_BUTTONS: ReadonlyArray<[PracticeControl, string, number, number]> = [
  ['practice', 'PRACTICE', 9, 10],
  ['chain', 'CHAIN', -18, 10],
  ['derailleur', 'DERAILLEUR', -6, 12],
  ['crank', 'CRANK', 6, 10],
  ['show-jam', 'NEXT SCENARIO', -12, 16],
  ['keep-going', 'KEEP GOING', 6, 12],
  ['stop-for-jam', 'STOP & CHECK', -8, 14],
  ['replay-practice', 'PRACTICE AGAIN', 0, 18],
  ['exit-practice', 'EXIT PRACTICE', 19, 13]
];

const MENU_CARD: ModeCard = {
  title: 'Field Guide',
  body: 'Practice a task, keep a field journal, or take a quiet moment.',
  hint: 'Choose a mode.',
  choices: [
    { id: 'inspect', label: 'Inspect' }, { id: 'everyday', label: 'Everyday' }, { id: 'nature', label: 'Nature' },
    { id: 'play', label: 'Play' }, { id: 'quiet', label: 'Quiet' }, { id: 'privacy', label: 'Privacy' }
  ]
};

const PRIVACY_CARD: ModeCard = {
  title: 'Your privacy',
  body: 'Scan Bike requests the camera only when you start a live scan. The Lens does not save or send scan frames.',
  hint: 'Saved issue categories and sighting counts stay in local Lens storage. Quiet sessions are temporary.',
  choices: []
};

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
  @input homePairLink: string = '';
  @input @allowUndefined bikeDeviceModel: MLAsset | undefined;
  @input scanFromPreviewCamera: boolean = false;

  private guide: GuideEngine = new GuideEngine();
  private unsubscribe: Array<() => void> = [];
  private demoRoot: SceneObject | null = null;
  private trainer: TrainingRig | null = null;
  private trackedCamera: Transform | undefined;
  private closeUp = false;
  private closeUpAvailable = false;
  private heading: Text | null = null;
  private vision: BikeVision | null = null;
  private scanStage: ScanStage | null = null;
  private scanFeedback = '';
  private markers: Partial<Record<Step['anchor'], SceneObject>> = {};
  private controls: Partial<Record<GuideControl, SceneObject>> = {};
  private activeControls: readonly GuideControl[] = [];
  private lastControlPress = -Infinity;
  private practice: BikePractice | null = null;
  private feedback = '';
  private screen: FieldScreen = 'menu';
  private panel: FieldModesUI | null = null;
  private activities: FieldActivities | null = null;
  private home: HomeChecklist | null = null;
  private readonly quiet = new QuietCheckIn();
  private readingFont!: Font;

  onAwake(): void {
    this.createEvent('OnStartEvent').bind(() => this.initialize());
    this.createEvent('OnDestroyEvent').bind(() => this.dispose());
  }

  private initialize(): void {
    this.readingFont = requireAsset('../Fonts/Atkinson Hyperlegible Next.ttf') as Font;
    const root = this.createObject(this.getSceneObject(), 'Field Guide training station', new vec3(0, -6, -135));
    this.demoRoot = root;
    const heading = this.createText(root, 'Training label', new vec3(-15, 13, 0), 66, 34, 3);
    this.heading = heading;
    heading.text = 'BICYCLE TRAINING RIG';
    heading.textFill.color = new vec4(0.64, 0.84, 0.9, 1);

    const customMarkers = {
      wheel: this.wheelMarker, chain: this.chainMarker, derailleur: this.derailleurMarker,
      sprocket: this.sprocketMarker, crank: this.crankMarker
    };
    this.markers = customMarkers;
    if (!Object.values(customMarkers).every(Boolean)) this.trainer = createTrainingRig(root);

    this.titleText = this.titleText || this.createText(root, 'Step title', new vec3(17, 12, 0), 94, 30, 5);
    this.bodyText = this.bodyText || this.createText(root, 'Instruction', new vec3(17, 5, 0), 76, 30, 9);
    this.footerText = this.footerText || this.createText(root, 'Confirmation', new vec3(17, -5, 0), 66, 30, 10);
    this.statusText = this.statusText || this.createText(root, 'Progress and feedback', new vec3(0, -24, 0), 60, 60, 4);
    this.statusText.textFill.color = new vec4(1, 0.85, 0.51, 1);

    this.bindControl(root, 'scan', 'SCAN BIKE', -25, 12, undefined, () => this.scanBike());
    this.bindControl(root, 'exit-scan', 'EXIT SCAN', 18, 12, undefined, () => this.reset());
    this.bindControl(root, 'place', 'PIN DRIVETRAIN', -6, 17, undefined, () => this.pinDrivetrain());
    this.bindControl(root, 'start', 'TRAINING', -12, 12, this.startButton, () => this.startManualTarget());
    this.bindControl(root, 'back', 'BACK', -18, 10, this.backButton, () => this.back());
    this.bindControl(root, 'confirm', 'CONFIRM', -6, 11, this.confirmButton, () => this.confirm());
    this.bindControl(root, 'next', 'NEXT', 6, 10, this.nextButton, () => this.advance());
    this.bindControl(root, 'stop', 'STOP', 18, 10, this.stopButton, () => this.stop());
    // Keep RESET clear of START so a repeated input cannot select the new button.
    this.bindControl(root, 'reset', 'RESET', -18, 13, this.resetButton, () => this.reset());
    this.bindControl(root, 'modes', 'MODES', -1, 9, undefined, () => this.openModes());
    this.bindControl(root, 'home', 'HOME', 21, 10, undefined, () => this.openHome());
    for (const [action, label, x, width] of PRACTICE_BUTTONS) {
      this.bindControl(root, action, label, x, width, undefined, () => this.selectPracticeAction(action));
    }
    this.trackedCamera = findTrackedCamera()?.getSceneObject().getTransform();
    if (this.trackedCamera && this.trainer) {
      this.createEvent('UpdateEvent').bind(() => this.updateCloseUp());
    }
    this.updateView();
    const clock = this.createEvent('DelayedCallbackEvent');
    clock.bind(() => {
      if (this.screen === 'home') this.renderMode();
      clock.reset(15);
    });
    clock.reset(15);
    this.log('Training station initialized.');
  }

  private updateCloseUp(): void {
    let hideDetails = false;
    if (this.closeUpAvailable && this.trackedCamera && this.trainer && this.demoRoot?.enabled) {
      const eye = this.trackedCamera.getWorldPosition();
      const bike = this.trainer.root.getTransform().getWorldPosition();
      const distance = Math.hypot(eye.x - bike.x, eye.y - bike.y, eye.z - bike.z);
      hideDetails = distance < (this.closeUp ? CLOSE_UP_EXIT_CM : CLOSE_UP_ENTER_CM);
    }
    if (this.closeUp === hideDetails) return;
    this.closeUp = hideDetails;
    for (const text of [this.heading, this.titleText, this.bodyText, this.footerText]) {
      if (text) text.enabled = !hideDetails;
    }
  }

  private createObject(parent: SceneObject, name: string, location: vec3): SceneObject {
    const object = global.scene.createSceneObject(name);
    object.setParent(parent);
    object.getTransform().setLocalPosition(location);
    return object;
  }

  private createText(parent: SceneObject, name: string, location: vec3, size: number, width: number, height: number): Text {
    const text = this.createObject(parent, name, location).createComponent('Component.Text');
    text.font = this.readingFont;
    text.size = size;
    text.layoutRect = Rect.create(-width / 2, width / 2, -height / 2, height / 2);
    text.horizontalOverflow = HorizontalOverflow.Wrap;
    text.verticalOverflow = VerticalOverflow.Shrink;
    return text;
  }

  private bindControl(
    root: SceneObject, event: GuideControl, label: string, x: number, width: number,
    interactable: Interactable | undefined, action: () => void
  ): void {
    const activate = () => {
      const now = getTime();
      if (!this.activeControls.includes(event) || now - this.lastControlPress < REPEAT_PRESS_INTERVAL_SECONDS) return;
      this.lastControlPress = now;
      action();
    };
    if (interactable) {
      const unsubscribe = interactable.onInteractorTriggerStart.add(activate);
      if (typeof unsubscribe === 'function') this.unsubscribe.push(unsubscribe);
    } else {
      const object = this.createObject(root, label, new vec3(x, -16, 0));
      const button = object.createComponent(Button.getTypeName()) as Button;
      button.setVariant({ theme: 'System3', shape: 'Rectangle', style: ['start', 'confirm', 'scan', 'place'].includes(event) ? 'Primary' : 'Secondary' });
      button.size = new vec3(width, 5, 1);
      button.initialize();
      const caption = this.createText(object, `${label} caption`, new vec3(0, 0, 0.85), 64, width - 1, 3.6);
      caption.text = label;
      const unsubscribe = button.onTriggerUp.add(activate);
      if (typeof unsubscribe === 'function') this.unsubscribe.push(unsubscribe);
      this.controls[event] = object;
    }
  }

  private updateView(): void {
    const state = this.guide.getSnapshot();
    this.closeUpAvailable = state.target === 'training-bicycle' && state.phase === 'guide';
    this.updateCloseUp();
    if (this.scanStage && this.scanStage !== 'guide') { this.renderScan(); return; }
    const presentation = getGuidePresentation(this.guide);
    const practice = this.practice ? getPracticeCard(this.practice) : null;
    const view = practice || presentation;
    if (this.titleText) this.titleText.text = view.title;
    let instruction = view.body;
    if (!practice && presentation.showChainRoute) {
      if (this.vision?.sample) instruction = 'Follow the gold line off the rear sprocket. Locate the front chainring. Seat the chain with the drivetrain still.';
      else if (this.vision || !this.trainer) instruction = 'Locate the rear sprocket and front chainring. On a stable bike, seat the chain with the drivetrain still.';
    }
    if (this.bodyText) this.bodyText.text = instruction;
    if (this.footerText) this.footerText.text = view.footer;
    if (this.statusText) {
      this.statusText.text = practice
        ? `${practice.answered}/2 practice checks`
        : this.feedback || `${state.confirmed.length}/${this.guide.steps.length} confirmed · ${this.vision ? (this.vision.sample ? 'Photo Preview' : 'Camera guide') : 'Training only'}`;
    }
    for (const [part, marker] of Object.entries(this.markers)) {
      if (marker) marker.enabled = !this.vision && view.target === part;
    }
    this.trainer?.show(this.vision ? null : view.target, !this.vision && !practice && presentation.showChainRoute);
    this.vision?.showPart(view.target, presentation.showChainRoute, view.title, instruction);
    if (this.heading && this.vision?.sample) {
      this.heading.text = view.target && view.target !== 'wheel' && view.target !== 'crank'
        ? 'DRIVETRAIN PHOTO · PREVIEW' : 'REAL BIKE PHOTO · PREVIEW';
    }
    this.showControls(practice?.controls ?? VISIBLE_CONTROLS[state.phase]);
  }

  private showControls(controls: readonly GuideControl[]): void {
    this.activeControls = controls;
    for (const [event, control] of Object.entries(this.controls)) {
      if (control) control.enabled = this.activeControls.includes(event as GuideControl);
    }
  }

  scanBike(): void {
    if ((this.scanStage && this.scanStage !== 'retry') || !this.demoRoot || this.guide.getSnapshot().phase !== 'choose') return;
    try {
      this.vision?.destroy();
      this.vision = new BikeVision(this, this.demoRoot, {
        model: this.bikeDeviceModel, editorCamera: this.scanFromPreviewCamera, font: this.readingFont
      });
      if (this.trainer) this.trainer.root.enabled = false;
      if (this.heading) this.heading.text = this.vision.sample ? 'REAL BIKE PHOTO · PREVIEW' : 'LIVE BIKE SCAN';
      this.scanStage = 'scanning';
      this.updateView();
      this.vision.scan((result, failure) => {
        if (result) {
          this.vision?.showDetection(result);
          this.scanStage = 'found';
          this.scanFeedback = 'Bicycle detected · ' + Math.round(result.score * 100) + '% model confidence';
          this.log(this.scanFeedback);
        } else {
          this.scanStage = 'retry';
          this.scanFeedback = failure || 'No bicycle found. Frame one stationary bike in good light.';
          this.log('SCAN: ' + this.scanFeedback);
        }
        this.updateView();
      });
    } catch (error) {
      this.scanStage = 'retry';
      this.scanFeedback = 'Bike scan could not start. Exit or try again.';
      this.log('SCAN: ' + error);
      this.updateView();
    }
  }

  pinDrivetrain(): void {
    if (this.scanStage !== 'found' || !this.vision) return;
    this.scanStage = 'placing';
    this.updateView();
    this.vision.place(success => {
      if (!success) {
        this.scanStage = 'found';
        this.scanFeedback = 'No surface found. Aim at the stationary drivetrain and retry.';
        this.updateView();
        return;
      }
      this.scanStage = 'guide';
      this.apply('PIN DRIVETRAIN', this.guide.transition('start', { target: 'camera-bicycle' }));
    });
  }

  private renderScan(): void {
    const found = this.scanStage === 'found';
    const busy = this.scanStage === 'scanning' || this.scanStage === 'placing';
    if (this.titleText) this.titleText.text = found ? 'BICYCLE FOUND' : busy ? 'ARIADNE’S THREAD' : 'SCAN NEEDS A RETRY';
    if (this.bodyText) this.bodyText.text = found
      ? (this.vision?.sample ? 'This is a real bike photo. Pin the drivetrain to open the annotated repair lesson.' : 'Aim the center of your view at the chain and rear gears. Pin only once you can see them.')
      : this.scanStage === 'scanning' ? 'Finding a bicycle in the frame.' : this.scanStage === 'placing'
        ? 'Looking for the surface you aimed at.' : this.scanFeedback;
    if (this.footerText) this.footerText.text = found
      ? 'Start with the bike stable and away from traffic.' : 'The Lens does not confirm repair safety.';
    if (this.statusText) this.statusText.text = found ? this.scanFeedback : this.vision?.sample ? 'Photo sample · SPECS Preview' : 'Camera guide';
    this.showControls(found ? ['place', 'exit-scan'] : busy ? ['exit-scan'] : ['scan', 'exit-scan']);
  }

  private clearVision(): void {
    this.vision?.destroy();
    this.vision = null;
    this.scanStage = null;
    this.scanFeedback = '';
    if (this.trainer) this.trainer.root.enabled = true;
    if (this.heading) this.heading.text = 'BICYCLE TRAINING RIG';
  }

  private selectPracticeAction(action: PracticeControl): void {
    if (action === 'practice' || action === 'replay-practice') this.practice = startBikePractice();
    else if (action === 'exit-practice') this.practice = null;
    else if (this.practice) this.practice = answerBikePractice(this.practice, action);
    this.log(`PRACTICE: ${action} → ${this.practice?.stage ?? 'welcome'}`);
    this.updateView();
  }

  private openModes(): void {
    if (!this.panel) this.panel = new FieldModesUI(this.getSceneObject(), this.readingFont, id => this.selectModeAction(id));
    if (!this.activities) {
      let saved: string | undefined;
      try { saved = global.persistentStorageSystem.store.getString(LOCAL_FIELD_KEY); }
      catch { this.log('Field journal local storage unavailable.'); }
      this.activities = new FieldActivities(saved);
    }
    this.screen = 'menu';
    if (this.demoRoot) this.demoRoot.enabled = false;
    this.panel.open(MENU_CARD, { id: 'bike', label: 'Bike lesson' });
    this.log('MODES: OPEN');
  }

  private openHome(): void {
    if (!this.panel) this.panel = new FieldModesUI(this.getSceneObject(), this.readingFont, id => this.selectModeAction(id));
    if (!this.home) {
      let saved: string | undefined;
      try { saved = global.persistentStorageSystem.store.getString(LOCAL_HOME_KEY); }
      catch { this.log('Home checklist storage unavailable.'); }
      this.home = new HomeChecklist(saved, value => global.persistentStorageSystem.store.putString(LOCAL_HOME_KEY, value), this.sharedHome());
    }
    this.screen = 'home';
    if (this.demoRoot) this.demoRoot.enabled = false;
    const open = this.home.open();
    this.panel.open(this.home.card(Date.now()), { id: 'home-back', label: 'Back' });
    void open.then(() => { if (this.screen === 'home') this.renderMode(); });
    this.log('HOME: OPEN');
  }

  private sharedHome(): HomeTransport | undefined {
    const value = this.homePairLink?.trim() || '';
    const link = /^(https:\/\/[a-z\d.-]+(?::\d+)?)\/home\.html#home=([a-f0-9]{48})$/i.exec(value);
    if (!link) {
      if (value) this.log('Home pairing requires a private HTTPS checklist link.');
      return;
    }
    const [, origin, key] = link;
    return async action => {
      const internet = require('LensStudio:InternetModule') as InternetModule;
      const response = await internet.fetch(`${origin}/api/household`, {
        method: action ? 'PATCH' : 'GET',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        ...(action ? { body: JSON.stringify(action) } : {})
      });
      if (response.status !== 200) throw new Error('The private checklist could not be reached or updated.');
      return await response.json() as { home?: unknown };
    };
  }

  private selectModeAction(id: string): void {
    if (!this.panel) return;
    if (this.screen === 'home') {
      if (!this.home) return;
      if (id === 'home-back') {
        if (!this.home.back()) {
          this.panel.hide();
          this.screen = 'menu';
          if (this.demoRoot) this.demoRoot.enabled = true;
          return;
        }
        this.renderMode();
      } else {
        const selection = this.home.choose(id, Date.now());
        this.renderMode();
        void selection.then(() => { if (this.screen === 'home') this.renderMode(); });
      }
      return;
    }
    if (!this.activities) return;
    if (id === 'bike') {
      this.panel.hide();
      if (this.demoRoot) this.demoRoot.enabled = true;
      return;
    }
    if (id === 'menu') {
      this.quiet.close();
      this.screen = 'menu';
    } else if (this.screen === 'menu') {
      if (!MENU_CARD.choices.some(choice => choice.id === id)) return;
      const mode = id as FieldMode | 'quiet' | 'privacy';
      this.screen = mode;
      if (mode === 'quiet') this.quiet.open();
      else if (mode !== 'privacy') this.activities.open(mode);
      this.log(`MODE: ${mode}`);
    } else if (this.screen === 'quiet') {
      this.quiet.choose(id, getTime());
    } else if (this.screen !== 'privacy') {
      const previous = this.activities.serialize();
      if (this.activities.choose(id)) {
        const current = this.activities.serialize();
        if (current !== previous) {
          try { global.persistentStorageSystem.store.putString(LOCAL_FIELD_KEY, current); }
          catch { this.log('Field journal storage write failed.'); }
        }
      }
    }
    this.renderMode();
  }

  private renderMode(): void {
    if (!this.panel) return;
    if (this.screen === 'home') {
      if (!this.home) return;
      this.panel.show(this.home.card(Date.now()), { id: 'home-back', label: 'Back' });
      return;
    }
    if (!this.activities) return;
    if (this.screen === 'menu') {
      this.panel.show(MENU_CARD, { id: 'bike', label: 'Bike lesson' });
      return;
    }
    const card = this.screen === 'quiet' ? this.quiet.getCard(getTime())
      : this.screen === 'privacy' ? PRIVACY_CARD : this.activities.getCard();
    this.panel.show(card, { id: 'menu', label: 'All modes' });
  }

  private log(message: string): void {
    if (this.enableLogs) print(`[SPECS Field Guide] ${message}`);
  }

  private apply(label: string, result: { ok: boolean; reason?: string }): void {
    this.log(`${label}: ${result.ok ? 'OK' : `DENIED ${result.reason}`}`);
    this.feedback = result.reason === 'confirmation_required'
      ? 'Confirm this check before continuing.'
      : result.reason === 'at_first_step' ? 'You are at the first step.' : '';
    this.updateView();
  }

  /** Public methods are callable from CLAD/LEAF harnesses and inspector wiring. */
  startManualTarget(): void { this.apply('START', this.guide.transition('start', { target: 'training-bicycle' })); }
  confirm(): void { this.apply('CONFIRM', this.guide.transition('confirm')); }
  advance(): void { this.apply('NEXT', this.guide.transition('next')); }
  back(): void { this.apply('BACK', this.guide.transition('back')); }
  stop(): void { this.apply('STOP', this.guide.transition('stop', { reason: 'Stopped by user. If any part looks unsafe, ask a qualified bicycle mechanic.' })); }
  reset(): void { this.clearVision(); this.apply('RESET', this.guide.transition('reset')); }

  private dispose(): void {
    this.clearVision();
    this.panel?.destroy();
    this.panel = null;
    for (const remove of this.unsubscribe) remove();
    this.unsubscribe = [];
    if (this.demoRoot && !this.demoRoot.isBeingDestroyed) this.demoRoot.destroy();
    this.demoRoot = null;
  }
}
