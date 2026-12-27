/**
 * Follows a target value smoothly, so the steps of a mouse wheel don't make things jump.
 * Call the returned function with the new target. The first one is taken at once.
 */
export function createGlide(onChange: (value: number) => void) {
  let target = 0;
  let value: number | null = null;
  let frame = 0;
  let last = 0;

  const move = (now: number) => {
    const elapsed = Math.max(0, Math.min(50, now - last));
    last = now;
    value ??= target;
    value += (target - value) * (1 - Math.exp(-elapsed / 140));

    if (Math.abs(target - value) < 0.0003) {
      value = target;
      frame = 0;
    } else {
      frame = requestAnimationFrame(move);
    }
    onChange(value);
  };

  return (next: number) => {
    target = next;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(move);
  };
}
