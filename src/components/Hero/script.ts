import { byId } from "../../scripts/dom";
import { createGlide } from "../../scripts/glide";
import { prefersCalm } from "../../scripts/motion";

// Scrolling down moves the photo up inside its frame and brings it a little closer.
// The yellow and coral shapes float up too, each at its own speed (see --rise in styles.css)
const header = byId("top");
const photo = byId("hero-photo");
const photoFrame = photo.parentElement as HTMLElement;
const ZOOM = 0.16;

const floatTo = createGlide((progress) => {
  const spare = photo.offsetHeight - photoFrame.clientHeight;
  photo.style.transform = `translateY(${-spare * progress}px) scale(${1 + ZOOM * progress})`;
  header.style.setProperty("--scrolled", progress.toFixed(4));
});

/** 0 when the photo comes into view (or at the top of the page), 1 when it has left */
function follow() {
  const box = photoFrame.getBoundingClientRect();
  const top = box.top + scrollY;
  const start = Math.max(0, top - innerHeight);
  const end = top + box.height;
  floatTo(Math.max(0, Math.min(1, (scrollY - start) / (end - start))));
}

if (!prefersCalm) {
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  follow();
}

// The round shapes can be dragged, and spring back when dropped
document.querySelectorAll<HTMLElement>(".dot").forEach((dot) => {
  let startX = 0;
  let startY = 0;

  dot.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
    startY = event.clientY;
    dot.setPointerCapture(event.pointerId);
    dot.classList.add("on");
  });
  dot.addEventListener("pointermove", (event) => {
    if (!dot.classList.contains("on")) return;
    dot.style.transform = `translate(${event.clientX - startX}px, ${event.clientY - startY}px)`;
  });

  const release = () => {
    dot.classList.remove("on");
    dot.style.transform = "";
  };
  dot.addEventListener("pointerup", release);
  dot.addEventListener("pointercancel", release);
});
