import { byId } from "../../scripts/dom";
import { prefersCalm } from "../../scripts/motion";
import { createCursor, hasCursor, INVENTORY, OPEN_STATUS, type Cursor } from "./cursor";
import type { Highlight, Motion } from "./types";

/**
 * The picture frame of a highlight. Pictures change by themselves while the frame is on screen.
 * Pointing at it pauses them, and on touch screens a tap does.
 */
const frame = byId("highlight-frame");
const text = byId("highlight-text");

/** Time between pictures, in milliseconds */
const PACE: Partial<Record<Motion, number>> = { curtain: 3600, read: 2600, up: 2600 };

let highlight: Highlight;
let current = 0;
let paused = false;
let onScreen = false;
let timer = 0;
let cursor: Cursor | null = null;
/** Status Tracking zooms in by itself only once */
let hasZoomed = false;
/** The last press was a drag, so the click that follows it doesn't count */
let wasDragged = false;

const is = (motion: Motion) => highlight.motion === motion;
const pictures = () => [...frame.querySelectorAll("img")];
const isTouch = (event: Event) => (event as PointerEvent).pointerType !== "mouse";

/* ---------- Showing a picture ---------- */

function showPicture(index: number) {
  const previous = current;
  current = index;
  frame.dataset.p = String(index);
  pictures().forEach((image, i) => {
    image.classList.toggle("on", i === index);
    image.classList.toggle("was", i === previous && previous !== index);
  });
  if (is("up")) stackPictures();
}

const step = (by: number) => {
  const count = highlight.pictures.length;
  showPicture((current + by + count) % count);
};

/** Microsite: the next picture waits below the frame and the previous one above. The one that swaps ends jumps unseen */
function stackPictures() {
  const images = pictures();
  images.forEach((image, i) => {
    const place = [0, 100, -100][(i - current + images.length) % images.length];
    const before = image.style.getPropertyValue("--y");
    image.style.transition = before !== "" && Math.abs(place - Number(before)) > 100 ? "none" : "";
    image.style.setProperty("--y", String(place));
  });
}

/** Half and half: -1 rests in the middle, 0 stretches the left picture and 1 the right one */
const stretch = (side: number) => {
  frame.dataset.on = String(side);
};

function stretchUnder(event: Event) {
  const side = pictures().indexOf(event.target as HTMLImageElement);
  if (is("split") && side >= 0) stretch(side);
}

function zoom() {
  hasZoomed = true;
  showPicture(current ? 0 : 1);
  play();
}

/**
 * Inventory opens on the status picture ("intro": no cursor and no close button).
 * Once a visitor opens that picture ("visitor"), nothing plays until they close it.
 */
const setStatus = (status: "intro" | "visitor" | "") => {
  frame.dataset.status = status;
};

function showDemoPicture(index: number, byVisitor: boolean) {
  showPicture(index);
  if (is("stock")) setStatus(byVisitor && index === INVENTORY.status ? "visitor" : "");
}

/* ---------- Playing and pausing ---------- */

export function play() {
  clearTimeout(timer);
  clearInterval(timer);
  cursor?.freeze();
  const mayPlay = !paused && onScreen;

  if (is("stock") && frame.dataset.status === "intro") {
    if (mayPlay)
      timer = window.setTimeout(() => {
        showPicture(INVENTORY.list);
        setStatus("");
        play();
      }, 2000);
    return;
  }
  if (!mayPlay || prefersCalm || frame.dataset.status === "visitor") return;

  if (cursor) {
    const { next } = cursor;
    timer = window.setTimeout(() => {
      next();
      timer = window.setInterval(next, 3000);
    }, 900);
  } else if (is("dive")) {
    if (!hasZoomed) timer = window.setTimeout(zoom, 2000);
  } else if (PACE[highlight.motion]) {
    timer = window.setInterval(() => step(1), PACE[highlight.motion]);
  }
}

const pause = () => {
  paused = true;
  play();
};
const resume = () => {
  paused = false;
  play();
};

/* ---------- Dragging ---------- */

let press: { x: number; y: number; dragging: boolean; offset: number } | null = null;

const startDrag = (event: PointerEvent) => {
  if (press) press.dragging = true;
  wasDragged = true;
  frame.setPointerCapture(event.pointerId);
  frame.classList.add("held");
  pause();
};

/** Hospital: the edge follows the pointer, then finishes in the direction it was moving */
function dragSideways(event: PointerEvent) {
  if (!press) return;
  const distance = event.clientX - press.x;
  if (!press.dragging) {
    if (Math.abs(distance) < 6) return;
    startDrag(event);
  }
  if (Math.abs(distance) > 3) {
    const direction = distance < 0 ? 0 : 1;
    if (current !== direction) showPicture(direction);
    press.x = event.clientX;
  }
  const box = frame.getBoundingClientRect();
  const edge = ((event.clientX - box.left) / box.width) * 100;
  frame.style.setProperty("--x", `${Math.max(0, Math.min(100, edge))}%`);
}

/** Microsite: up for the next picture, down for the previous one */
function dragUpDown(event: PointerEvent) {
  if (!press) return;
  const distance = event.clientY - press.y;
  if (!press.dragging) {
    if (Math.abs(distance) < 6) return;
    startDrag(event);
  }
  press.offset = Math.max(-frame.clientHeight, Math.min(frame.clientHeight, distance));
  frame.style.setProperty("--d", `${press.offset}px`);
}

function endDrag(event: PointerEvent) {
  const ended = press;
  press = null;
  if (!ended?.dragging) return;
  frame.classList.remove("held");
  frame.style.removeProperty("--x");
  frame.style.removeProperty("--d");
  if (is("up")) {
    const farEnough = Math.abs(ended.offset) > Math.min(40, frame.clientHeight * 0.15);
    if (event.type === "pointerup" && farEnough) step(ended.offset < 0 ? 1 : -1);
    else stackPictures();
  }
  if (isTouch(event)) paused = false;
  play();
}

frame.addEventListener("pointerdown", (event) => {
  wasDragged = false;
  const canDrag = (is("read") || is("up")) && event.isPrimary;
  press = canDrag ? { x: event.clientX, y: event.clientY, dragging: false, offset: 0 } : null;
});
frame.addEventListener("pointermove", (event) => {
  if (press && !event.buttons && !press.dragging) press = null;
  if (is("read")) dragSideways(event);
  if (is("up")) dragUpDown(event);
});
frame.addEventListener("pointerup", endDrag);
frame.addEventListener("pointercancel", endDrag);
frame.addEventListener("dragstart", (event) => {
  if (is("read") || is("up")) event.preventDefault();
});

/* ---------- Pointing, clicking and keys ---------- */

frame.addEventListener("pointerenter", (event) => {
  if (!isTouch(event)) pause();
});
frame.addEventListener("pointerleave", (event) => {
  if (isTouch(event)) return;
  if (is("split")) stretch(-1);
  resume();
});
frame.addEventListener("pointerover", (event) => {
  if (!isTouch(event)) stretchUnder(event);
});
frame.addEventListener("focusin", stretchUnder);
frame.addEventListener("focusout", () => {
  if (is("split")) stretch(-1);
});

frame.addEventListener("click", (event) => {
  stretchUnder(event);
  if (wasDragged || is("split") || is("group") || (event.target as Element).closest(".hand")) return;
  if (is("dive")) return zoom();

  if (cursor) {
    const closesStatus = is("stock") && current === INVENTORY.status;
    pause();
    cursor.clickAt(event.clientX, event.clientY);
    if (closesStatus && isTouch(event)) resume();
  } else if (prefersCalm) {
    step(1);
  } else if (isTouch(event)) {
    paused = !paused;
    play();
  }
});

frame.addEventListener("keydown", (event) => {
  const { key } = event;
  const confirms = key === "Enter" || key === " ";

  if (is("read") && (key === "ArrowLeft" || key === "ArrowRight")) {
    event.preventDefault();
    showPicture(key === "ArrowLeft" ? 0 : 1);
    play();
  } else if (is("up") && (key === "ArrowUp" || key === "ArrowDown")) {
    event.preventDefault();
    step(key === "ArrowDown" ? 1 : -1);
    play();
  } else if (is("dive") && confirms) {
    event.preventDefault();
    zoom();
  } else if (is("stock")) {
    const isOpen = current === INVENTORY.status;
    const onPicture = (event.target as Element).tagName === "IMG" && confirms;
    if (!onPicture && !(key === "Escape" && isOpen)) return;
    event.preventDefault();
    cursor?.setStep(isOpen ? 0 : OPEN_STATUS);
    showDemoPicture(isOpen ? INVENTORY.list : INVENTORY.status, true);
    resume();
  }
});

// After a tap has paused a demo, touching anything else lets it go on
addEventListener("pointerdown", (event) => {
  if (isTouch(event) && cursor && paused && !frame.contains(event.target as Node)) resume();
});

/* ---------- Filling the frame ---------- */

const paragraphs = (texts: string[]) => texts.map((item) => `<p>${item}</p>`).join("");

/** Four user groups: a row of pictures that work as buttons, with the chosen group described below */
function showGroups({ summary, pictures: groups }: Highlight) {
  const items = groups
    .map(({ src, caption }) => `<button type="button"><img src="${src}" alt=""><span>${caption}</span></button>`)
    .join("");
  frame.innerHTML = `<p>${summary}</p><div>${items}</div>`;
  const buttons = [...frame.querySelectorAll("button")];

  const choose = (index: number) => {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    text.innerHTML = `<h3>${groups[index].caption}</h3><p class="about">${groups[index].text ?? ""}</p>`;
  };
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => {
      choose(i);
      text.classList.remove("pop");
      void text.offsetWidth; // restarts the animation
      text.classList.add("pop");
    }),
  );
  choose(0);
}

function showPictures({ title, summary, text: body, motion, pictures: items }: Highlight) {
  frame.innerHTML = items
    .map(({ src, caption }, i) => {
      const isStatus = motion === "stock" && i === INVENTORY.status;
      const focusable = motion === "split" || isStatus ? ' tabindex="0"' : "";
      return `<img decoding="sync" src="${src}" alt="${title}: ${caption}"${focusable}${isStatus ? ' role="button"' : ""}>`;
    })
    .join("");
  text.innerHTML = `<h3>${title}</h3><p class="sum">${summary}</p>${paragraphs(body)}`;
}

export function showHighlight(chosen: Highlight) {
  cursor?.remove();
  cursor = null;
  highlight = chosen;
  current = 0;
  paused = false;
  hasZoomed = false;
  setStatus("");
  delete frame.dataset.on;

  const { motion, hint } = chosen;
  const isGroup = motion === "group";
  frame.className = `show ${motion}`;
  // Pictures fill the full width, and the frame takes their own shape, so nothing is cropped or squeezed
  frame.style.aspectRatio = String(chosen.pictures[0].ratio);
  byId("highlight").classList.toggle("solo", isGroup);
  text.classList.remove("pop");
  text.setAttribute("aria-live", isGroup ? "polite" : "off");

  if (hint) {
    frame.tabIndex = 0;
    frame.setAttribute("role", motion === "dive" ? "button" : "group");
    frame.setAttribute("aria-label", hint);
  } else {
    ["tabindex", "role", "aria-label"].forEach((name) => frame.removeAttribute(name));
  }

  if (isGroup) showGroups(chosen);
  else showPictures(chosen);

  if (motion === "stock") {
    showPicture(INVENTORY.status);
    setStatus("intro");
  } else if (!isGroup) {
    showPicture(0);
  }
  if (motion === "split") stretch(-1);
  if (hasCursor(motion))
    cursor = createCursor({
      frame,
      motion,
      currentPicture: () => current,
      showPicture: showDemoPicture,
      pause,
      resume,
    });
  play();
}

new IntersectionObserver(
  ([entry]) => {
    onScreen = entry.isIntersecting;
    frame.dataset.vis = onScreen ? "1" : "0";
    play();
  },
  { threshold: 0.3 },
).observe(frame);
