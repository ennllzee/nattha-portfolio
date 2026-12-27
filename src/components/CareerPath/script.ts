import { byId } from "../../scripts/dom";
import { prefersCalm } from "../../scripts/motion";

// The ball rolls down the path as the page scrolls. It glides toward its place on every frame, so wheel steps don't make it jump
const road = byId("road");
let target = 0;
let position = -1;
let frame = 0;
let last = 0;

function glide(now: number) {
  const elapsed = Math.max(0, Math.min(50, now - last));
  last = now;
  position += (target - position) * (1 - Math.exp(-elapsed / 140));

  if (Math.abs(target - position) < 0.0003) {
    position = target;
    frame = 0;
  } else {
    frame = requestAnimationFrame(glide);
  }
  road.style.setProperty("--p", position.toFixed(5));
}

function follow() {
  const box = road.getBoundingClientRect();
  road.style.setProperty("--h", `${box.height}px`);
  target = Math.max(0, Math.min(1, (innerHeight * 0.6 - box.top) / box.height));
  if (position < 0) position = target;
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(glide);
  }
}

if (!prefersCalm) {
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  follow();
}
