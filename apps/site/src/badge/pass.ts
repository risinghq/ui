import {
  face,
  lathe,
  model,
  part,
  place,
  plate,
  rounded,
  surface,
  sweep,
  RibbonGeometry,
} from "@risinghq/ui/space";
import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type Texture,
} from "three";

import {
  bandSize,
  canvasOf,
  printBand,
  printCard,
  sheetSize,
  type Design,
} from "./print.ts";

// The lanyard swings the pass around the middle of its card and holds it here.
const strapEnd = 1.51;
const card = { width: 1.6, height: 2.25, thickness: 0.022, bevel: 0.006 };
const slotHeight = 1;

function printed(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

/** A closed wire loop: an ellipse in the plane of two directions. */
function loop(
  middle: Vector3,
  across: Vector3,
  along: Vector3,
  radius: number,
) {
  const steps = 40;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i / steps) * Math.PI * 2;
    const center = middle
      .clone()
      .addScaledVector(across, Math.cos(angle))
      .addScaledVector(along, Math.sin(angle));
    return { center, radius };
  });
}

function clasp(envMap: Texture | null) {
  const steel = surface("steel", {
    detail: { pattern: "brush", repeat: [2, 6], strength: 0.0004 },
    envMap,
    color: 0x85888c,
    envMapIntensity: 1.1,
  });
  const hook = loop(
    new Vector3(0, slotHeight + 0.14, 0),
    new Vector3(0, 0, 0.055),
    new Vector3(0, 0.15, 0),
    0.016,
  );
  const ring = loop(
    new Vector3(0, strapEnd - 0.01, 0),
    new Vector3(0.205, 0, 0),
    new Vector3(0, 0.075, 0),
    0.018,
  );
  const swivel = lathe(
    [
      [0, 0],
      [0.034, 0],
      [0.042, 0.01],
      [0.042, 0.07],
      [0.028, 0.085],
      [0.028, 0.11],
      [0.046, 0.12],
      [0.046, 0.15],
      [0, 0.155],
    ],
    32,
  );
  return model({
    loops: part(sweep([hook, ring], 12), steel),
    swivel: place(part(swivel, steel), [0, slotHeight + 0.275, 0]),
  });
}

export function badge(design: Design, envMap: Texture | null) {
  const sheet = canvasOf(sheetSize);
  const strip = canvasOf(bandSize);
  const sheetMap = printed(sheet);
  const bandMap = printed(strip);
  bandMap.wrapS = RepeatWrapping;
  bandMap.repeat.x = 1.2;

  const plastic = {
    detail: {
      pattern: "grain" as const,
      repeat: [5, 5] as [number, number],
      strength: 0.0006,
    },
    envMap,
    envMapIntensity: 0.2,
    specularIntensity: 0.3,
    clearcoat: 0.4,
  };
  const stock = surface("laminate", plastic);
  const front = surface("laminate", {
    ...plastic,
    map: sheetMap,
    // The print lies on the card, so it wins where depth can't tell them apart.
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -8,
  });

  // The outline lies in x and z, so the top of the card is at negative z.
  const outline = rounded(card.width, card.height, 0.1);
  const slot = [rounded(0.3, 0.085, 0.042, [0, -slotHeight])];
  const surfaceHeight = card.thickness / 2 + card.bevel + 0.002;
  const body = model({
    stock: part(plate(outline, card.thickness, card.bevel, slot), stock),
    print: place(part(face(outline, slot), front), [0, surfaceHeight, 0]),
  });

  const pass = model({
    card: place(body, [0, 0, 0], [Math.PI / 2, 0, 0]),
    clasp: clasp(envMap),
  });
  const strap = part(
    new RibbonGeometry(0.35),
    surface("canvas", {
      map: bandMap,
      detail: { pattern: "weave", repeat: [12, 2], strength: 0.0016 },
      envMap,
      envMapIntensity: 0.2,
      specularIntensity: 0.14,
      sheen: 0.11,
    }),
  );

  function print(next: Design) {
    printCard(sheet, next);
    printBand(strip, next);
    stock.color.set(next.card);
    sheetMap.needsUpdate = bandMap.needsUpdate = true;
  }

  print(design);
  return { pass, strap, print };
}
