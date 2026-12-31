import {
  AnimationClip,
  AnimationMixer,
  LoopOnce,
  LoopRepeat,
  MathUtils,
  Quaternion,
  QuaternionKeyframeTrack,
  Vector3,
  VectorKeyframeTrack,
  type KeyframeTrack,
  type Object3D,
} from "three";

type Turn = [seconds: number, degrees: number];
type Slide = [seconds: number, offset: [number, number, number]];

// Quaternion keys take the shortest way round, so a longer turn needs keys between.
function shortTurns(keys: Turn[]) {
  const dense = keys.slice(0, 1);
  for (let i = 1; i < keys.length; i++) {
    const [start, from] = keys[i - 1]!;
    const [end, to] = keys[i]!;
    const steps = Math.max(1, Math.ceil(Math.abs(to - from) / 90));
    for (let step = 1; step <= steps; step++) {
      const share = step / steps;
      dense.push([start + (end - start) * share, from + (to - from) * share]);
    }
  }
  return dense;
}

/** Turn a part about its own axis. Degrees count from the pose it has now. */
export function turn(part: Object3D, axis: "x" | "y" | "z", keys: Turn[]) {
  const direction = new Vector3();
  direction[axis] = 1;
  const dense = shortTurns(keys);
  const poses = dense.flatMap(([, degrees]) => {
    const angle = MathUtils.degToRad(degrees);
    const turned = new Quaternion().setFromAxisAngle(direction, angle);
    return turned.premultiply(part.quaternion).toArray();
  });
  return new QuaternionKeyframeTrack(
    `${part.uuid}.quaternion`,
    dense.map(([seconds]) => seconds),
    poses,
  );
}

/** Move a part in its parent's space. Offsets count from the place it has now. */
export function slide(part: Object3D, keys: Slide[]) {
  return new VectorKeyframeTrack(
    `${part.uuid}.position`,
    keys.map(([seconds]) => seconds),
    keys.flatMap(([, offset]) =>
      new Vector3(...offset).add(part.position).toArray(),
    ),
  );
}

/** Tracks find their parts by uuid, so a clip fits only the model it was made for. */
export function clip(name: string, tracks: KeyframeTrack[]) {
  return new AnimationClip(name, -1, tracks);
}

/** Plays a clip until it ends or the returned function stops it, leaving the pose. */
export function play(
  root: Object3D,
  motion: AnimationClip,
  loop: boolean,
  draw: () => void,
) {
  const mixer = new AnimationMixer(root);
  const action = mixer.clipAction(motion);
  action.setLoop(loop ? LoopRepeat : LoopOnce, Infinity);
  action.clampWhenFinished = true;
  action.play();

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    mixer.update(loop ? 0 : motion.duration);
    draw();
    return () => {};
  }

  let previous = performance.now();
  let frame = requestAnimationFrame(advance);
  function advance(now: number) {
    mixer.update(Math.max(0, now - previous) / 1000);
    previous = now;
    draw();
    if (action.isRunning()) frame = requestAnimationFrame(advance);
  }
  return () => cancelAnimationFrame(frame);
}
