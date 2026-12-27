/** True when the visitor asked their device for less motion. */
export const prefersCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const DURATION = 640;
let finishEarly: (() => void) | null = null;

/** Jumps to the end of the animation that is running, if there is one. */
export const finishMotion = () => finishEarly?.();

export const isMoving = () => finishEarly !== null;

/**
 * Runs `step` with a value that goes smoothly from 0 to 1, then `end`.
 * Slow phones take smaller steps instead of skipping ahead.
 */
export function animate(step: (progress: number) => void, end: () => void) {
  let frame = 0;
  let last = 0;
  let time = 0;

  const finish = () => {
    cancelAnimationFrame(frame);
    finishEarly = null;
    step(1);
    end();
  };
  finishEarly = finish;
  if (prefersCalm) return finish();

  const tick = (now: number) => {
    if (last) time += Math.min(now - last, 34) / DURATION;
    last = now;
    if (time >= 1) return finish();
    step(0.5 - Math.cos(Math.PI * time) / 2);
    frame = requestAnimationFrame(tick);
  };
  step(0);
  frame = requestAnimationFrame(tick);
}

/** Moves the page at once, without the smooth scrolling that links use. */
export const nudgePage = (distance: number) => scrollBy({ top: distance, behavior: "instant" });
