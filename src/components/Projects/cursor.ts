import { prefersCalm } from "../../scripts/motion";
import type { Motion } from "./types";

/**
 * The cursor that plays the Table Service and Inventory demos by itself.
 * Visitors can also drag it. Places are pixels in the 669 x 455 pictures.
 */
const WIDTH = 669;
const HEIGHT = 455;

type Point = [x: number, y: number];
/** Center and size of a part of the picture that can be clicked */
type Area = [x: number, y: number, width: number, height: number];

interface Step {
  at: Point;
  /** The picture to show after the click */
  picture: number;
}

interface Demo {
  start: Point;
  steps: Step[];
  /** Only the first steps repeat by themselves. The others need a visitor */
  repeats: number;
  /** After a visitor's click, move on to the exact place of the step */
  snaps?: boolean;
  /** The step for a click at this point, given the picture on screen */
  stepAt: (point: Point, picture: number) => number;
}

const isInside = ([x, y]: Point, areas: Area[]) =>
  areas.some(([cx, cy, width, height]) => Math.abs(x - cx) <= width / 2 && Math.abs(y - cy) <= height / 2);

const VACANT_TABLES: Area[] = [
  [555, 114, 102, 60],
  [292, 173, 60, 60],
  [380, 173, 60, 60],
  [555, 201, 102, 60],
  [204, 253, 60, 60],
  [292, 253, 60, 60],
  [380, 253, 60, 60],
  [555, 288, 102, 60],
  [174, 375, 102, 60],
  [428, 375, 102, 60],
  [555, 375, 102, 60],
];
const RESERVED_TABLES: Area[] = [
  [204, 173, 60, 60],
  [301, 375, 102, 60],
];

const STATUS_THUMBNAIL: Area[] = [[78, 397, 140, 95]];
const EDIT_BUTTONS: Area[] = [[599, 318, 46, 156]];
const DIALOG: Area[] = [[333, 228, 378, 224]];
const DIALOG_BUTTONS: Area[] = [[453, 312, 112, 26]];

/** The inventory pictures: the list, the meaning of each status, and the edit dialog */
export const INVENTORY = { list: 0, status: 1, dialog: 2 } as const;
/** The step that opens the status picture */
export const OPEN_STATUS = 2;

const demos: Partial<Record<Motion, Demo>> = {
  // White space, then a vacant table, then a reserved table
  pulse: {
    start: [105, 130],
    steps: [
      { at: [105, 130], picture: 0 },
      { at: [292, 173], picture: 1 },
      { at: [204, 173], picture: 2 },
    ],
    repeats: 3,
    snaps: true,
    stepAt: (point) => (isInside(point, RESERVED_TABLES) ? 2 : isInside(point, VACANT_TABLES) ? 1 : 0),
  },
  // The gray button closes the dialog and a blue button opens it
  stock: {
    start: [80, 250],
    steps: [
      { at: [426, 312], picture: INVENTORY.list },
      { at: [599, 250], picture: INVENTORY.dialog },
      { at: [78, 397], picture: INVENTORY.status },
    ],
    repeats: 2,
    stepAt: (point, picture) => {
      if (picture === INVENTORY.status) return 0;
      if (isInside(point, STATUS_THUMBNAIL)) return OPEN_STATUS;
      if (picture === INVENTORY.dialog) return isInside(point, DIALOG) && !isInside(point, DIALOG_BUTTONS) ? 1 : 0;
      return isInside(point, EDIT_BUTTONS) ? 1 : 0;
    },
  },
};

export const hasCursor = (motion: Motion) => motion in demos;

interface CursorOptions {
  frame: HTMLElement;
  motion: Motion;
  currentPicture: () => number;
  showPicture: (picture: number, byVisitor: boolean) => void;
  pause: () => void;
  resume: () => void;
}

export type Cursor = ReturnType<typeof createCursor>;

export function createCursor({ frame, motion, currentPicture, showPicture, pause, resume }: CursorOptions) {
  const demo = demos[motion] as Demo;
  let step = 0;
  let timer = 0;

  const hand = document.createElement("button");
  hand.type = "button";
  hand.className = "hand";
  hand.setAttribute("aria-label", "Cursor: drag it to click, or press Enter for the next step");
  hand.innerHTML =
    '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M6 6v27l7-6.5 5 11.5 5.5-2.4-5-11.3H28z" fill="#172b3a" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  frame.append(hand);

  const moveTo = ([x, y]: Point) => {
    hand.style.left = `${(x / WIDTH) * 100}%`;
    hand.style.top = `${(y / HEIGHT) * 100}%`;
  };

  /** Where the tip of the cursor is now, also in the middle of a move */
  const position = (): Point => {
    const box = hand.getBoundingClientRect();
    const around = frame.getBoundingClientRect();
    const scale = WIDTH / around.width;
    return [(box.left + 6 - around.left) * scale, (box.top + 6 - around.top) * scale];
  };

  const showClick = () => {
    hand.classList.remove("tap");
    void hand.offsetWidth; // restarts the animation
    hand.classList.add("tap");
  };

  /** Moves to the next step and clicks there */
  const next = () => {
    const index = (step + 1) % demo.repeats;
    const { at, picture } = demo.steps[index];
    moveTo(at);
    clearTimeout(timer);
    timer = window.setTimeout(
      () => {
        showClick();
        step = index;
        showPicture(picture, false);
      },
      prefersCalm ? 0 : 1150,
    );
  };

  /** Stops where it is, even halfway */
  const freeze = () => {
    clearTimeout(timer);
    if (hand.classList.contains("held")) return;
    const here = position();
    hand.style.transition = "none";
    moveTo(here);
    void hand.offsetWidth;
    hand.style.transition = "";
  };

  /** A visitor clicked at this point of the picture */
  const click = (point: Point) => {
    const index = demo.stepAt(point, currentPicture());
    moveTo(point);
    showClick();
    step = index;
    showPicture(demo.steps[index].picture, true);
    if (demo.snaps && index) moveTo(demo.steps[index].at);
  };

  /** The same, for a place on the screen */
  const clickAt = (clientX: number, clientY: number) => {
    const box = frame.getBoundingClientRect();
    const scale = WIDTH / box.width;
    click([(clientX - box.left) * scale, (clientY - box.top) * scale]);
  };

  let drag: { x: number; y: number; from: Point } | null = null;

  hand.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    pause();
    drag = { x: event.clientX, y: event.clientY, from: position() };
    hand.setPointerCapture(event.pointerId);
    hand.classList.add("held");
  });
  hand.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const scale = WIDTH / frame.clientWidth;
    const keepIn = (value: number, max: number) => Math.max(4, Math.min(max, value));
    moveTo([
      keepIn(drag.from[0] + (event.clientX - drag.x) * scale, WIDTH - 9),
      keepIn(drag.from[1] + (event.clientY - drag.y) * scale, HEIGHT - 4),
    ]);
  });
  const release = (event: PointerEvent) => {
    if (!drag) return;
    drag = null;
    const here = position();
    hand.classList.remove("held");
    click(here);
    if (event.pointerType !== "mouse") resume();
  };
  hand.addEventListener("pointerup", release);
  hand.addEventListener("pointercancel", release);

  hand.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    pause();
    next();
  });
  hand.addEventListener("blur", () => {
    if (!frame.matches(":hover")) resume();
  });

  moveTo(demo.start);

  return {
    next,
    freeze,
    clickAt,
    /** Continues from this step the next time the demo plays */
    setStep: (index: number) => {
      step = index;
    },
    remove: () => clearTimeout(timer),
  };
}
