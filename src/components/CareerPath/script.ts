import { byId } from "../../scripts/dom";
import { createGlide } from "../../scripts/glide";
import { prefersCalm } from "../../scripts/motion";

// The ball rolls down the path as the page scrolls
const road = byId("road");
const rollTo = createGlide((progress) => road.style.setProperty("--p", progress.toFixed(5)));

function follow() {
  const box = road.getBoundingClientRect();
  road.style.setProperty("--h", `${box.height}px`);
  rollTo(Math.max(0, Math.min(1, (innerHeight * 0.6 - box.top) / box.height)));
}

if (!prefersCalm) {
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  follow();
}
