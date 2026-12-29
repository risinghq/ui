import { RibbonGeometry } from "@risinghq/ui/space";
import { Group, Vector3 } from "three";
import { expect, test, vi } from "vitest";

import { lanyard } from "./lanyard.ts";

test("the badge stays attached through the drop, drag and release and stops drawing at rest", () => {
  let next: FrameRequestCallback | undefined;
  let time = performance.now();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    next = callback;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    next = undefined;
  });

  function advance(frames: number) {
    for (let i = 0; i < frames && next; i++) {
      const tick: FrameRequestCallback = next;
      next = undefined;
      time += 1000 / 60;
      tick(time);
    }
  }

  try {
    const pass = new Group();
    const strap = new RibbonGeometry(0.35);
    const motion = lanyard(pass, strap, () => {});
    motion.drop();
    advance(720);
    expect(pass.position.y).toBeCloseTo(-0.28, 1);
    expect(next).toBeUndefined();

    motion.move(new Vector3(1, 1, 0));
    advance(10);
    expect(pass.position.x).toBeCloseTo(1);
    motion.release();
    advance(720);
    expect(pass.position.y).toBeCloseTo(-0.28, 1);
    expect(next).toBeUndefined();
  } finally {
    vi.unstubAllGlobals();
  }
});
