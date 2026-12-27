import { byId } from "../../scripts/dom";
import { animate, finishMotion, nudgePage } from "../../scripts/motion";

// One panel is open at a time.
// Wide screens: pointing at a panel or clicking it opens it.
// Small screens: tapping opens or closes a panel, and a sideways swipe opens one.
const list = byId("strengths");
const panels = [...list.children] as HTMLElement[];
const smallScreen = matchMedia("(max-width: 900px)");

const textOf = (panel: HTMLElement) => panel.lastElementChild as HTMLElement;
const buttonOf = (panel: HTMLElement) => panel.querySelector("button") as HTMLButtonElement;
const openPanel = () => panels.find((panel) => panel.classList.contains("on"));

function show(chosen: HTMLElement | null) {
  panels.forEach((panel) => {
    panel.classList.toggle("on", panel === chosen);
    buttonOf(panel).setAttribute("aria-expanded", String(panel === chosen));
  });
}

function setHeight(text: HTMLElement, height: number) {
  text.style.height = `${Math.round(height)}px`;
  text.style.paddingBottom = `${Math.min(22, Math.round(height))}px`;
}

/** The old panel folds up while the new one unfolds. The tapped one moves only as far as it needs to be fully seen. */
function toggle(panel: HTMLElement) {
  finishMotion();
  const open = openPanel();
  const closing = open === panel;
  const other = open && !closing ? open : null;
  const otherHeight = other ? textOf(other).offsetHeight : 0;
  const top = () => panel.getBoundingClientRect().top;
  const start = top();

  const folding = closing ? panel : other;
  folding?.classList.add("fold");
  show(closing ? null : panel);

  const height = textOf(panel).offsetHeight;
  const highest = Math.max(64, Math.min(start, innerHeight - 84 - height));
  const move = closing ? 0 : start - highest;
  let from: number | null = start;
  let done = 0;

  animate(
    (progress) => {
      const before = from ?? top();
      from = null;
      setHeight(textOf(panel), height * (closing ? 1 - progress : progress));
      if (other) setHeight(textOf(other), otherHeight * (1 - progress));
      nudgePage(top() - before + move * (progress - done));
      done = progress;
    },
    () => {
      [panel, other].forEach((item) => {
        if (!item) return;
        item.classList.remove("fold");
        textOf(item).style.height = textOf(item).style.paddingBottom = "";
      });
    },
  );
}

panels.forEach((panel) => {
  buttonOf(panel).addEventListener("click", () => (smallScreen.matches ? toggle(panel) : show(panel)));
  panel.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && !smallScreen.matches) show(panel);
  });
});

let swipe: { panel: HTMLElement; x: number } | null = null;
list.addEventListener("pointerdown", (event) => {
  const panel = (event.target as Element).closest("li");
  swipe = panel && smallScreen.matches && event.pointerType !== "mouse" ? { panel, x: event.clientX } : null;
});
list.addEventListener("pointerup", (event) => {
  const started = swipe;
  swipe = null;
  if (started && Math.abs(event.clientX - started.x) > 30 && started.panel !== openPanel()) toggle(started.panel);
});
list.addEventListener("pointercancel", () => {
  swipe = null;
});

smallScreen.addEventListener("change", () => {
  finishMotion();
  if (!openPanel()) show(panels[0]);
});
