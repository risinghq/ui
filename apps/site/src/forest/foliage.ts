import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
} from "three";

import { randomSource } from "./random.ts";
import type { Leaf } from "./species.ts";

export type DrawnLeaf = Exclude<Leaf, "oak" | "ash" | "pine">;
type Point = [number, number];

const size = 1024;
const lengths = { oval: 104, heart: 112, palmate: 132, fan: 104 };

// The right half of a maple leaf, from the stalk at the origin to the tip at y = 1.
const lobes: Point[] = [
  [0.06, 0],
  [0.34, -0.04],
  [0.3, 0.1],
  [0.44, 0.16],
  [0.66, 0.42],
  [0.5, 0.44],
  [0.46, 0.54],
  [0.22, 0.46],
  [0.28, 0.7],
  [0.16, 0.74],
];

function outline(leaf: DrawnLeaf) {
  const path = new Path2D();
  path.moveTo(0, 0);

  if (leaf === "palmate") {
    for (const [x, y] of lobes) path.lineTo(x, y);
    path.lineTo(0, 1);
    for (const [x, y] of lobes.toReversed()) path.lineTo(-x, y);
  } else if (leaf === "fan") {
    path.quadraticCurveTo(0.16, 0.42, 0.64, 0.6);
    path.quadraticCurveTo(0.5, 1, 0.05, 0.96);
    path.lineTo(0, 0.66);
    path.lineTo(-0.05, 0.96);
    path.quadraticCurveTo(-0.5, 1, -0.64, 0.6);
    path.quadraticCurveTo(-0.16, 0.42, 0, 0);
  } else {
    const [baseWidth, baseY, tipWidth] =
      leaf === "heart" ? [0.62, -0.24, 0.52] : [0.36, 0.1, 0.36];
    path.bezierCurveTo(baseWidth, baseY, tipWidth, 0.66, 0, 1);
    path.bezierCurveTo(-tipWidth, 0.66, -baseWidth, baseY, 0, 0);
  }

  path.closePath();
  return path;
}

function fanVeins(path: Path2D) {
  for (let i = -4; i <= 4; i++) {
    path.moveTo(0, 0.06);
    path.quadraticCurveTo(i * 0.03, 0.45, i * 0.125, 0.86 - i * i * 0.014);
  }
}

function palmateVeins(path: Path2D) {
  path.moveTo(0, 0);
  path.lineTo(0, 0.95);
  for (const side of [-1, 1]) {
    path.moveTo(0, 0.02);
    path.lineTo(side * 0.6, 0.4);
    path.moveTo(0, 0.02);
    path.lineTo(side * 0.31, 0);
  }
}

function pinnateVeins(path: Path2D) {
  path.moveTo(0, 0);
  path.lineTo(0, 0.95);
  for (let y = 0.12; y < 0.8; y += 0.13) {
    const reach = 0.2 * Math.sin(Math.PI * Math.min(1, y + 0.2));
    for (const side of [-1, 1]) {
      path.moveTo(0, y);
      path.quadraticCurveTo(
        side * reach * 0.6,
        y + 0.05,
        side * reach,
        y + 0.12,
      );
    }
  }
}

const drawVeins = {
  fan: fanVeins,
  palmate: palmateVeins,
  oval: pinnateVeins,
  heart: pinnateVeins,
};

function leafBrush(
  ink: OffscreenCanvasRenderingContext2D,
  leaf: DrawnLeaf,
  random: () => number,
) {
  const blade = outline(leaf);
  const veins = new Path2D();
  drawVeins[leaf](veins);

  return (x: number, y: number, angle: number) => {
    const length = lengths[leaf] * (0.72 + random() * 0.45);
    const hue = 88 + random() * 18;
    const light = 24 + random() * 17;

    const shade = ink.createLinearGradient(-0.5, 0, 0.5, 0.3);
    shade.addColorStop(0, `hsl(${hue} 47% ${light + 6}%)`);
    shade.addColorStop(0.5, `hsl(${hue} 50% ${light}%)`);
    shade.addColorStop(0.51, `hsl(${hue} 50% ${light - 5}%)`);
    shade.addColorStop(1, `hsl(${hue} 52% ${light - 2}%)`);

    ink.save();
    ink.translate(x, y);
    ink.rotate(angle);
    ink.scale(length * (0.6 + random() * 0.4), length);
    ink.fillStyle = shade;
    ink.fill(blade);

    ink.strokeStyle = `hsl(${hue - 8} 42% ${light + 15}% / .55)`;
    ink.lineWidth = 0.014;
    ink.stroke(veins);
    ink.restore();
  };
}

function twig(ink: OffscreenCanvasRenderingContext2D, from: Point, to: Point) {
  ink.strokeStyle = "#54452f";
  ink.lineWidth = 6;
  ink.beginPath();
  ink.moveTo(...from);
  ink.lineTo(...to);
  ink.stroke();
}

// Filtering blends a leaf's edge with its clear neighbours, so those need a leaf's colour too.
function fillClearPixels(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3]! > 8) continue;
    pixels[i] = 62;
    pixels[i + 1] = 92;
    pixels[i + 2] = 34;
  }
}

function sprayTexture(ink: OffscreenCanvasRenderingContext2D) {
  const { data } = ink.getImageData(0, 0, size, size);
  fillClearPixels(data);

  const texture = new DataTexture(new Uint8Array(data.buffer), size, size);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Draw a leafy twig growing from the first row, which a data texture maps to the bottom edge. */
export function drawSpray(leaf: DrawnLeaf) {
  const ink = new OffscreenCanvas(size, size).getContext("2d")!;
  const random = randomSource(11);
  const paintLeaf = leafBrush(ink, leaf, random);
  const middle = size / 2;

  twig(ink, [middle, 0], [middle, size * 0.8]);
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    const angle = side * (0.75 + random() * 0.35);
    const reach = size * (0.36 - i * 0.022);
    const base = size * (0.12 + i * 0.075);
    const across = Math.sin(angle) * reach;
    const up = Math.cos(angle) * reach;
    twig(ink, [middle, base], [middle + across, base + up]);

    for (let step = 1; step <= 4; step++) {
      const along = step / 4;
      const turn =
        step === 4 ? 0 : (step % 2 ? 1 : -1) * (0.7 + random() * 0.5);
      paintLeaf(middle + across * along, base + up * along, turn - angle);
    }
  }
  for (const turn of [-0.7, 0.6, 0]) paintLeaf(middle, size * 0.8, turn);

  return sprayTexture(ink);
}
