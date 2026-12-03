import { Button } from 'UIKit.lspkg/Scripts/Components/Button/Button';
import { FlexItem } from 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem';
import { FlexLayout } from 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout';
import { FlexAlign, FlexDirection, FlexJustify } from 'UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes';
import { CanvasController } from 'UIKit.lspkg/Scripts/Utility/CanvasController';
import { createChildSceneObjectWithParentLayer } from 'UIKit.lspkg/Scripts/Utility/SceneUtilities';
import { RoundedRectangle } from 'UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle';

type Choice = { id: string; label: string };
export type ModeCard = {
  title: string;
  body: string;
  hint: string;
  choices: readonly Choice[];
};

type ButtonSlot = { object: SceneObject; text: Text; choice?: Choice };

const WIDTH = 52;
const HEIGHT = 39;
const BUTTON_WIDTH = 14;
const BUTTON_HEIGHT = 5;
const PRESS_WINDOW_SECONDS = 0.75;

export class FieldModesUI {
  private readonly root: SceneObject;
  private readonly canvas: CanvasController;
  private readonly title: Text;
  private readonly body: Text;
  private readonly detail: Text;
  private readonly symbolFont: Font;
  private readonly rows: { slots: ButtonSlot[]; layout: FlexLayout }[];
  private readonly closeButton: ButtonSlot;
  private readonly column: FlexLayout;
  private readonly removeListeners: (() => void)[] = [];
  private lastPress = -Infinity;

  constructor(parent: SceneObject, private readonly readingFont: Font, onSelect: (id: string) => void) {
    this.root = createChildSceneObjectWithParentLayer('Field Modes panel', parent);
    this.root.getTransform().setLocalPosition(new vec3(0, -5, -115));
    this.canvas = new CanvasController(this.root);
    this.canvas.ensure(new vec2(WIDTH, HEIGHT));

    const plate = createChildSceneObjectWithParentLayer('Field Modes backing', this.root);
    const surface = plate.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle;
    surface.size = new vec2(WIDTH, HEIGHT);
    surface.cornerRadius = 2;
    surface.backgroundColor = new vec4(0.035, 0.085, 0.12, 1);

    const content = createChildSceneObjectWithParentLayer('Field Modes content', this.root);
    content.getTransform().setLocalPosition(new vec3(0, 0, 0.12));
    this.column = this.createLayout(content, FlexDirection.Column, WIDTH - 4, HEIGHT - 4);
    this.title = this.createLabel(content, 'Field screen title', 5, 107, new vec4(0.68, 0.96, 0.87, 1));
    this.body = this.createLabel(content, 'Field screen body', 8.4, 80, new vec4(0.97, 0.99, 1, 1));
    this.detail = this.createLabel(content, 'Field screen detail', 5.1, 67, new vec4(0.84, 0.91, 0.96, 1));
    this.symbolFont = this.body.font;
    this.title.font = readingFont;
    this.detail.font = readingFont;
    const activate = (id: string) => {
      if (!this.root.enabled) return;
      const now = getTime();
      if (now - this.lastPress < PRESS_WINDOW_SECONDS) return;
      this.lastPress = now;
      onSelect(id);
    };
    this.rows = [0, 1].map(index => {
      const row = this.createRow(content, `Field choices ${index + 1}`);
      const slots = [0, 1, 2].map(slot => this.createButton(row.object, `Field action ${index * 3 + slot + 1}`, activate));
      return { slots, layout: row.layout };
    });
    const nav = this.createRow(content, 'Field navigation');
    nav.layout.justifyContent = FlexJustify.Start;
    this.closeButton = this.createButton(nav.object, 'Field navigation button', activate);
    nav.layout.refreshChildren();
    this.column.refreshChildren();
    this.root.enabled = false;
  }

  show(card: ModeCard, navigation: Choice): void {
    this.title.text = card.title;
    this.writeReadingText(this.body, card.body);
    this.detail.text = card.hint;
    this.root.enabled = true;
    this.rows.forEach(({slots, layout}, row) => {
      slots.forEach((slot, index) => this.setSlot(slot, card.choices[row * 3 + index]));
      layout.refreshChildren();
    });
    this.setSlot(this.closeButton, navigation);
    this.column.refreshChildren();
  }

  open(card: ModeCard, navigation: Choice): void {
    this.lastPress = getTime();
    this.show(card, navigation);
  }

  hide(): void {
    this.root.enabled = false;
  }

  destroy(): void {
    for (const remove of this.removeListeners) remove();
    if (!this.root.isBeingDestroyed) this.root.destroy();
  }

  private createLayout(object: SceneObject, direction: FlexDirection, width: number, height: number): FlexLayout {
    const layout = object.createComponent(FlexLayout.getTypeName()) as FlexLayout;
    layout.direction = direction;
    layout.width = width;
    layout.height = height;
    layout.alignItems = FlexAlign.Center;
    layout.justifyContent = direction === FlexDirection.Column ? FlexJustify.Start : FlexJustify.Center;
    layout.columnGap = 1.6;
    return layout;
  }

  private sizeItem(object: SceneObject, width: number, height: number): void {
    const item = object.createComponent(FlexItem.getTypeName()) as FlexItem;
    item.overrideWidth = width;
    item.overrideHeight = height;
    item.flexShrink = 0;
  }

  private createLabel(parent: SceneObject, name: string, height: number, size: number, color: vec4): Text {
    const object = createChildSceneObjectWithParentLayer(name, parent);
    this.sizeItem(object, WIDTH - 8, height);
    return this.writeLabel(object, WIDTH - 8, height, size, color);
  }

  private writeLabel(object: SceneObject, width: number, height: number, size: number, color: vec4): Text {
    const text = object.createComponent('Component.Text');
    text.size = size;
    text.layoutRect = Rect.create(-width / 2, width / 2, -height / 2, height / 2);
    text.horizontalOverflow = HorizontalOverflow.Wrap;
    text.verticalOverflow = VerticalOverflow.Shrink;
    text.textFill.color = color;
    return text;
  }

  private createRow(parent: SceneObject, name: string): { object: SceneObject; layout: FlexLayout } {
    const object = createChildSceneObjectWithParentLayer(name, parent);
    this.sizeItem(object, WIDTH - 4, BUTTON_HEIGHT + 0.3);
    return { object, layout: this.createLayout(object, FlexDirection.Row, WIDTH - 4, BUTTON_HEIGHT) };
  }

  private createButton(parent: SceneObject, name: string, activate: (id: string) => void): ButtonSlot {
    const object = createChildSceneObjectWithParentLayer(name, parent);
    this.sizeItem(object, BUTTON_WIDTH, BUTTON_HEIGHT);
    const button = object.createComponent(Button.getTypeName()) as Button;
    button.setVariant({ theme: 'System3', shape: 'Rectangle', style: 'Secondary' });
    button.size = new vec3(BUTTON_WIDTH, BUTTON_HEIGHT, 1);
    button.initialize();

    const caption = createChildSceneObjectWithParentLayer(`${name} caption`, object);
    caption.getTransform().setLocalPosition(new vec3(0, 0, 0.85));
    const text = this.writeLabel(caption, BUTTON_WIDTH - 1, 3.9, 70, new vec4(1, 1, 1, 1));
    const slot: ButtonSlot = { object, text };
    const remove = button.onTriggerUp.add(() => {
      if (slot.choice && object.enabled) activate(slot.choice.id);
    });
    if (typeof remove === 'function') this.removeListeners.push(remove);
    return slot;
  }

  private setSlot(slot: ButtonSlot, choice?: Choice): void {
    slot.choice = choice;
    slot.object.enabled = choice !== undefined;
    if (!choice) return;
    slot.object.name = `Field: ${choice.label}`;
    this.writeReadingText(slot.text, choice.label);
  }

  private writeReadingText(text: Text, value: string): void {
    // The imported face has no glyphs for the three shape-game symbols.
    text.font = /[○△□]/u.test(value) ? this.symbolFont : this.readingFont;
    text.text = value;
  }
}
