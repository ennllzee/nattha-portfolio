import { byId } from "../../scripts/dom";
import { animate, finishMotion, isMoving, nudgePage, prefersCalm } from "../../scripts/motion";
import { showHighlight } from "./frame";
import type { Project } from "./types";

const projects: Project[] = JSON.parse(byId("project-data").textContent ?? "[]");

const tabs = byId("project-tabs");
const stage = byId("project-stage");
const buttons = byId("highlight-buttons");
const nextButton = byId<HTMLButtonElement>("highlight-next");
const video = byId<HTMLAnchorElement>("project-video");
const tab = (index: number) => byId(`project-${index}`);

/** Phones: the tabs are an accordion, and the open project sits right under its tab */
const phone = matchMedia("(max-width: 760px)");

let project = 0;
let highlight = 0;
/** Phones only: every project is closed */
let allClosed = false;
/** The page is moving by itself, so scrolling doesn't open projects until the visitor touches it */
let isJump = true;

const GRADUATION_TAG = `<span class="grad"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 1 9.5l11 5.5 11-5.5z" fill="#ffd166"/><path d="M6 13.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-3.5l-6 3z" fill="#ffd166"/></svg>Graduation project</span>`;

/* ---------- Drawing ---------- */

function drawHighlight() {
  const { highlights } = projects[project];
  buttons.querySelectorAll("button").forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === highlight));
  });
  const following = highlights[highlight + 1];
  nextButton.textContent = following ? `Next: ${following.title}` : "Next project";
  nextButton.style.display = !following && project === projects.length - 1 ? "none" : "";
  showHighlight(highlights[highlight]);
}

function drawProject() {
  const { color, dark, graduation, overview, highlights, video: videoLink } = projects[project];
  const isPhone = phone.matches;
  const textColor = (isDark?: boolean) => (isDark ? "#fff" : "#172b3a");
  if (!isPhone) allClosed = false;

  tabs.after(stage);
  tabs.innerHTML = projects
    .map((item, i) => {
      const isOpen = i === project && !allClosed;
      const style = isPhone || isOpen ? `--tab:${item.color};color:${textColor(item.dark)}` : "";
      const state = isPhone ? "aria-expanded" : "aria-pressed";
      const tag = item.graduation ? ` ${GRADUATION_TAG}` : "";
      return `<button type="button" id="project-${i}" ${state}="${isOpen}" style="${style}">${item.name}${tag}</button>`;
    })
    .join("");
  if (isPhone) tab(project).after(stage);

  stage.hidden = allClosed;
  stage.style.background = color;
  stage.style.setProperty("--bg", color);
  stage.style.color = textColor(dark);
  stage.classList.toggle("dk", Boolean(dark));

  byId("project-overview").innerHTML = overview.map((item) => `<p>${item}</p>`).join("");
  buttons.innerHTML =
    (graduation ? "" : "<h3>A closer look</h3>") +
    highlights.map(({ title }) => `<button type="button">${title}</button>`).join("");
  video.style.display = videoLink ? "" : "none";
  if (videoLink) video.href = videoLink;

  drawHighlight();
}

/* ---------- Opening a project on phones ---------- */

function setHeight(element: HTMLElement, height: number) {
  const value = Math.round(height);
  element.style.height = `${value}px`;
  element.style.paddingTop = `${Math.min(12, value)}px`;
  element.style.paddingBottom = "0";
}
const clearHeight = (element: HTMLElement) => {
  element.style.height = element.style.paddingTop = element.style.paddingBottom = "";
};

function switchTo(index: number) {
  project = index;
  highlight = 0;
  allClosed = false;
  drawProject();
}

/** After a tap: the old project folds up while the new one unfolds, and its tab moves up under the top bar */
function openByTap(index: number) {
  finishMotion();
  const oldTab = project;
  const oldHeight = stage.offsetHeight;
  const start = tab(index).getBoundingClientRect().top;
  const copy = !allClosed && index !== project && !prefersCalm ? (stage.cloneNode(true) as HTMLElement) : null;

  switchTo(index);
  isJump = true;
  const height = stage.offsetHeight;
  const goal = 55 + parseFloat(getComputedStyle(tab(index)).scrollMarginTop);

  if (copy) {
    [copy, ...copy.querySelectorAll("[id]")].forEach((element) => element.removeAttribute("id"));
    copy.inert = true;
    copy.classList.add("gone");
    tab(oldTab).after(copy);
  }
  animate(
    (progress) => {
      setHeight(stage, height * progress);
      if (copy) setHeight(copy, oldHeight * (1 - progress));
      nudgePage(tab(index).getBoundingClientRect().top - start - (goal - start) * progress);
    },
    () => {
      clearHeight(stage);
      copy?.remove();
    },
  );
}

/** While scrolling: opens the project, and keeps the tab that was reached in its place on screen */
function openByScroll(index: number, reached: number) {
  finishMotion();
  const top = () => tab(reached).getBoundingClientRect().top;
  const start = top();
  switchTo(index);
  const height = stage.offsetHeight;
  nudgePage(top() - Math.max(start, 64));

  if (reached === index) {
    animate(
      (progress) => setHeight(stage, height * progress),
      () => clearHeight(stage),
    );
  } else if (!prefersCalm) {
    const hidden = Math.max(0, height - innerHeight);
    stage.animate([{ clipPath: `inset(${height}px 0 0 0)` }, { clipPath: `inset(${hidden}px 0 0 0)` }], {
      duration: 640,
      easing: "cubic-bezier(0.25, 0.6, 0.3, 1)",
    });
  }
}

function close(index: number) {
  const height = stage.offsetHeight;
  animate(
    (progress) => setHeight(stage, height * (1 - progress)),
    () => {
      allClosed = true;
      clearHeight(stage);
      stage.hidden = true;
      tab(index).setAttribute("aria-expanded", "false");
    },
  );
}

/* ---------- Clicking and swiping ---------- */

/** The project whose tab was pressed, or -1 */
const pressedTab = (event: Event) => [...tabs.querySelectorAll(":scope > button")].indexOf(
  (event.target as Element).closest("#project-tabs > button") as Element,
);

tabs.addEventListener("click", (event) => {
  const index = pressedTab(event);
  if (index < 0) return;
  finishMotion();
  if (!phone.matches) switchTo(index);
  else if (index === project && !allClosed) close(index);
  else openByTap(index);
  tab(index).focus({ preventScroll: true });
});

// A sideways swipe on a closed tab opens it too
let swipe: { index: number; x: number } | null = null;
tabs.addEventListener("pointerdown", (event) => {
  const index = pressedTab(event);
  swipe = index >= 0 && phone.matches && event.pointerType !== "mouse" ? { index, x: event.clientX } : null;
});
tabs.addEventListener("pointerup", (event) => {
  const started = swipe;
  swipe = null;
  if (!started || Math.abs(event.clientX - started.x) <= 30) return;
  if (allClosed || started.index !== project) openByTap(started.index);
});
tabs.addEventListener("pointercancel", () => {
  swipe = null;
});

buttons.addEventListener("click", (event) => {
  const button = (event.target as Element).closest("button");
  if (!button) return;
  highlight = [...buttons.querySelectorAll("button")].indexOf(button);
  drawHighlight();
});

nextButton.addEventListener("click", () => {
  if (highlight < projects[project].highlights.length - 1) {
    highlight++;
    drawHighlight();
  } else if (phone.matches) {
    openByTap(project + 1);
  } else {
    switchTo((project + 1) % projects.length);
    byId("work").scrollIntoView();
  }
});

/* ---------- Opening projects by scrolling on phones ---------- */

// Jumps from links don't count: the visitor has to move the page
["pointerdown", "touchstart", "wheel", "keydown"].forEach((name) =>
  addEventListener(
    name,
    () => {
      if (isJump) finishMotion();
      isJump = false;
    },
    { passive: true, capture: true },
  ),
);
addEventListener("click", (event) => {
  if ((event.target as Element).closest('a[href^="#"]')) isJump = true;
});

let lastScroll = scrollY;
addEventListener(
  "scroll",
  () => {
    const moved = scrollY - lastScroll;
    lastScroll = scrollY;
    if (!moved || isJump || allClosed || isMoving() || !phone.matches) return;

    if (moved > 0 && project < projects.length - 1) {
      // Down: the next project opens once its tab reaches the top 20% of the screen
      const top = tab(project + 1).getBoundingClientRect().top;
      if (top > innerHeight * 0.2 || top <= -200) return;
      openByScroll(project + 1, project + 1);
      lastScroll = scrollY;
    } else if (moved < 0 && project > 0) {
      // Up: the previous one opens, showing its end first, once the open tab sinks to the bottom 20%
      const top = tab(project).getBoundingClientRect().top;
      if (top < innerHeight * 0.8 || top >= innerHeight + 200) return;
      openByScroll(project - 1, project);
      lastScroll = scrollY;
    }
  },
  { passive: true },
);

phone.addEventListener("change", () => {
  finishMotion();
  drawProject();
});

drawProject();

// Loads the pictures shortly before the section is reached, so a new highlight doesn't show a white frame first
const preload = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    projects
      .flatMap(({ highlights }) => highlights.flatMap(({ pictures }) => pictures))
      .forEach(({ src }) => {
        new Image().src = src;
      });
  },
  { rootMargin: "800px" },
);
preload.observe(tabs);
