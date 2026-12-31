import type { RibbonGeometry } from "@risinghq/ui/space";
import { CatmullRomCurve3, Vector3, type Group } from "three";

const height = 4.24;
const step = 1 / 60;
const arm = 1.51;
const reach = 3 + arm;

export function lanyard(pass: Group, band: RibbonGeometry, render: () => void) {
  const anchor = new Vector3();
  const upper = new Vector3();
  const lower = new Vector3();
  const clip = new Vector3();
  const card = new Vector3();
  const points = [anchor, upper, lower, clip, card];
  const prior = points.map(() => new Vector3());
  const curve = new CatmullRomCurve3(
    [clip, lower, upper, anchor],
    false,
    "chordal",
  );
  const delta = new Vector3();
  const target = new Vector3();
  const up = new Vector3(0, 1, 0);
  let held = false;
  let twist = 0;
  let spin = 0;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let previous = 0;
  let lag = 0;
  let frame = 0;
  let quiet = 0;

  function pose() {
    pass.position.copy(card);
    pass.quaternion.setFromUnitVectors(
      up,
      delta.subVectors(clip, card).normalize(),
    );
    pass.rotateY(twist);
    band.follow(curve);
    render();
  }

  // Strap segments can go slack. The last link is the rigid distance from clip to card center.
  function constrain(i: number) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const rigid = b === card;
    const length = delta.subVectors(b, a).length();
    if (!length || (!rigid && length <= 1)) return;
    const share = a === anchor ? 0 : rigid ? (held ? 1 : 0.8) : 0.5;
    delta.multiplyScalar(1 - (rigid ? arm : 1) / length);
    a.addScaledVector(delta, share);
    b.addScaledVector(delta, share - 1);
  }

  function advance() {
    for (let i = 1; i < points.length; i++) {
      const point = points[i]!;
      delta.subVectors(point, prior[i]!).clampLength(0, 0.3);
      prior[i]!.copy(point);
      point.addScaledVector(delta, 0.967);
      point.y -= 40 * step * step;
    }
    if (held) card.copy(target);
    for (let iteration = 0; iteration < 12; iteration++) {
      for (let i = 1; i < points.length; i++) constrain(i);
    }

    spin = spin * 0.93 - twist * 0.021;
    if (held) spin += (card.x - prior[4]!.x) * 0.09;
    twist = Math.max(-0.75, Math.min(0.75, twist + spin));
    const still = points.every(
      (point, i) => point.distanceToSquared(prior[i]!) < 1e-7,
    );
    quiet = still && Math.abs(spin) + Math.abs(twist) < 0.002 ? quiet + 1 : 0;
  }

  function tick(now: number) {
    frame = 0;
    lag += Math.min(0.1, (now - previous) / 1000);
    previous = now;
    while (lag >= step) {
      advance();
      lag -= step;
    }
    pose();
    if (quiet < 24) frame = requestAnimationFrame(tick);
  }

  function wake() {
    quiet = 0;
    if (frame) return;
    previous = performance.now();
    lag = step;
    frame = requestAnimationFrame(tick);
  }

  function drop() {
    cancelAnimationFrame(frame);
    frame = 0;

    held = false;
    twist = reduced.matches ? 0 : -0.5;
    spin = 0;
    points.forEach((point, i) => {
      const depth = i === 4 ? reach : i;
      if (reduced.matches) point.set(0, height - depth, 0);
      else
        point.set(
          i === 4 ? 1.6 : i * 0.5,
          height - (i === 4 ? arm : 0),
          i * 0.08,
        );
      prior[i]!.copy(point);
    });
    pose();
    if (!reduced.matches) wake();
  }

  function move(position: Vector3) {
    held = true;
    target.subVectors(position, anchor).clampLength(0, reach).add(anchor);
    wake();
  }

  function release() {
    if (reduced.matches) return drop();
    held = false;
    wake();
  }

  return { drop, move, release };
}
