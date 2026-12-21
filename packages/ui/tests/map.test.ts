import { describe, expect, test } from "vitest";

import {
  areaFeatures,
  besidePlace,
  boundsOf,
  crossesDateLine,
  lineFeatures,
  middleOf,
  nearest,
  nearestBox,
  placesOf,
} from "../src/map/geometry.ts";

const square = [
  { lat: 0, lng: 10 },
  { lat: 0, lng: 20 },
  { lat: 6, lng: 20 },
  { lat: 6, lng: 10 },
];

describe("what a map shows", () => {
  test("covers pins, lines and both kinds of area", () => {
    const places = placesOf({
      pins: [{ id: "pin", label: "Pin", lat: -5, lng: 0 }],
      lines: [{ id: "line", path: [{ lat: 1, lng: 30 }] }],
      areas: [
        { id: "outline", shape: square },
        {
          id: "islands",
          shape: {
            type: "MultiPolygon",
            coordinates: [
              [
                [
                  [40, 2],
                  [41, 2],
                  [41, 9],
                  [40, 2],
                ],
              ],
            ],
          },
        },
      ],
    });
    expect(boundsOf(places)).toEqual([0, -5, 41, 9]);
  });

  test("has no bounds without data", () => {
    expect(boundsOf(placesOf({}))).toBeUndefined();
  });

  test("places on both sides of the date line stay together", () => {
    const fiji = { lat: -18, lng: 178 };
    const samoa = { lat: -14, lng: -172 };
    const bounds = boundsOf([fiji, samoa]);
    expect(bounds).toEqual([178, -18, 188, -14]);
    expect(crossesDateLine(bounds)).toBe(true);
  });

  test("a map of the whole world keeps its usual view", () => {
    const bounds = boundsOf([
      { lat: 38, lng: -122 },
      { lat: 51, lng: 0 },
      { lat: 36, lng: 139 },
    ]);
    expect(bounds).toEqual([-122, 36, 139, 51]);
    expect(crossesDateLine(bounds)).toBe(false);
  });

  test("a line takes the short way over the date line and back", () => {
    const path = [
      { lat: 0, lng: 170 },
      { lat: 0, lng: -170 },
      { lat: 0, lng: 175 },
    ];
    const { features } = lineFeatures([{ id: "a", path }], (css) => css);
    expect(features[0]?.geometry.coordinates).toEqual([
      [170, 0],
      [190, 0],
      [175, 0],
    ]);
  });
});

describe("the popup of a place", () => {
  const frame = { left: 12, right: 240, top: 12, bottom: 188 };
  const size = { width: 120, height: 60 };

  test("stands above, centred, when there is room", () => {
    expect(besidePlace({ x: 126, y: 120 }, size, frame, 16)).toEqual({
      x: 66,
      y: 44,
    });
  });

  test("slides sideways and goes below near a corner", () => {
    expect(besidePlace({ x: 230, y: 40 }, size, frame, 16)).toEqual({
      x: 120,
      y: 56,
    });
  });

  test("starts at the frame when it is wider than the frame", () => {
    const wide = { width: 260, height: 60 };
    expect(besidePlace({ x: 126, y: 120 }, wide, frame, 16).x).toBe(12);
  });

  test("leaves with a place that leaves the frame", () => {
    expect(besidePlace({ x: -150, y: 120 }, size, frame, 16).x).toBe(-150);
  });
});

describe("areas", () => {
  test("an outline becomes a closed ring in longitude, latitude order", () => {
    const { features } = areaFeatures(
      [{ id: "a", label: "A", shape: square }],
      "a",
      (css) => css,
    );
    expect(features[0]?.geometry.coordinates).toEqual([
      [
        [10, 0],
        [20, 0],
        [20, 6],
        [10, 6],
        [10, 0],
      ],
    ]);
    expect(features[0]?.properties).toMatchObject({
      selected: true,
      selectable: true,
    });
  });

  test("the popup points at the middle", () => {
    expect(middleOf({ id: "a", shape: square })).toEqual({ lat: 3, lng: 15 });
  });
});

describe("a pointer beside a pin", () => {
  const box = (left: number) => ({
    left,
    right: left + 16,
    top: 0,
    bottom: 16,
  });
  const boxes = [box(0), box(18)];

  test("takes the pin it is nearest to", () => {
    expect(nearestBox(boxes, { x: 16.5, y: 8 }, 6)).toBe(0);
    expect(nearestBox(boxes, { x: 17.5, y: 8 }, 6)).toBe(1);
  });

  test("takes none beyond the margin", () => {
    expect(nearestBox(boxes, { x: 38, y: 20 }, 6)).toBe(1);
    expect(nearestBox(boxes, { x: 40, y: 22 }, 6)).toBe(-1);
  });
});

describe("arrows between pins", () => {
  const spots = [
    { x: 0, y: 0 },
    { x: 100, y: 10 },
    { x: 60, y: 200 },
  ];

  test("prefer the pin that is straight ahead", () => {
    expect(nearest(spots, 0, "right")).toBe(1);
    expect(nearest(spots, 0, "down")).toBe(2);
  });

  test("stay when nothing lies that way", () => {
    expect(nearest(spots, 0, "left")).toBe(-1);
  });
});
