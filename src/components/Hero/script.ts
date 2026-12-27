import { byId } from "../../scripts/dom";
import { prefersCalm } from "../../scripts/motion";

// The photo drifts a little slower than the page
const photo = byId("hero-photo");
let waiting = false;

function drift() {
  waiting = false;
  if (scrollY < innerHeight * 1.2) photo.style.transform = `translateY(${scrollY * 0.07}px)`;
}

if (!prefersCalm) {
  addEventListener(
    "scroll",
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(drift);
    },
    { passive: true },
  );
  drift();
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
