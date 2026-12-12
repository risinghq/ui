// A polaroid stack's behaviour, for any framework's markup: a pointer drags
// any photo off the pile and lifts it to the top. Once every photo has been
// moved away, the restack button shows and slides them back.
//
// The markup, inside the root:
//   [data-slot="polaroid"]          one per photo
//   [data-slot="polaroid-restack"]  a button, hidden until every photo moved
// A photo carries data-dragging while the pointer holds it.

import { motionAllowed } from "./motion.ts";

/** How far a photo must travel before it counts as moved off the pile. */
const MOVED_PX = 40;
const RESTACK_MS = 600;
const RESTACK_STAGGER_MS = 50;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

/** Where a photo rests in the pile. Unset fields take the fanned default. */
export type PolaroidPlace = {
  /** Degrees of rest tilt. */
  tilt?: number;
  /** CSS lengths that offset the photo from the pile's corner. */
  x?: string;
  y?: string;
};

const TILTS = [-7, 8, -3, 5];

/** The custom properties that tilt the i-th photo and fan it from the pile. */
export function fanned(
  i: number,
  place: PolaroidPlace = {},
): Record<"--tilt" | "--x" | "--y", string> {
  return {
    "--tilt": `${place.tilt ?? TILTS[i % TILTS.length]}deg`,
    "--x": place.x ?? `${i * 2.5}rem`,
    "--y": place.y ?? (i % 2 ? "1.1rem" : "0rem"),
  };
}

type Drag = {
  photo: HTMLElement;
  pointer: number;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
};

/** Starts the stack in `root`. Returns the teardown. */
export function polaroidStack(root: HTMLElement): () => void {
  const photos = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="polaroid"]'),
  ];
  const restack = root.querySelector<HTMLButtonElement>(
    '[data-slot="polaroid-restack"]',
  );
  const offset = new Map(photos.map((p) => [p, { x: 0, y: 0 }]));
  let top = photos.length;
  let drag: Drag | undefined;

  const place = (photo: HTMLElement, x: number, y: number) => {
    offset.set(photo, { x, y });
    photo.style.transform = x || y ? `translate(${x}px, ${y}px)` : "";
  };

  const syncRestack = () => {
    if (!restack) return;
    restack.hidden = ![...offset.values()].every(
      ({ x, y }) => Math.hypot(x, y) > MOVED_PX,
    );
  };

  function down(event: PointerEvent) {
    const photo = (event.target as Element).closest<HTMLElement>(
      '[data-slot="polaroid"]',
    );
    if (!photo || !offset.has(photo) || event.button !== 0) return;
    const base = offset.get(photo) ?? { x: 0, y: 0 };
    drag = {
      photo,
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: base.x,
      baseY: base.y,
    };
    photo.setPointerCapture(event.pointerId);
    photo.style.zIndex = String(++top);
    photo.setAttribute("data-dragging", "");
  }

  function move(event: PointerEvent) {
    if (drag?.pointer !== event.pointerId) return;
    place(
      drag.photo,
      drag.baseX + event.clientX - drag.startX,
      drag.baseY + event.clientY - drag.startY,
    );
  }

  function up(event: PointerEvent) {
    if (drag?.pointer !== event.pointerId) return;
    drag.photo.removeAttribute("data-dragging");
    drag = undefined;
    syncRestack();
  }

  function gather() {
    for (const [i, photo] of photos.entries()) {
      const { x, y } = offset.get(photo) ?? { x: 0, y: 0 };
      place(photo, 0, 0);
      photo.style.zIndex = "";
      if (!motionAllowed()) continue;
      photo.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
        {
          duration: RESTACK_MS,
          delay: i * RESTACK_STAGGER_MS,
          easing: EASE,
          fill: "backwards",
        },
      );
    }
    top = photos.length;
    syncRestack();
  }

  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  restack?.addEventListener("click", gather);
  syncRestack();

  return () => {
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerup", up);
    root.removeEventListener("pointercancel", up);
    restack?.removeEventListener("click", gather);
  };
}
