import { describe, expect, it } from "vitest";

import { ranged } from "./worker.ts";

const asset = () =>
  new Response(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]));
const bytes = async (res: Response) => [
  ...new Uint8Array(await res.arrayBuffer()),
];

describe("ranged", () => {
  it("cuts a closed range to a 206", async () => {
    const res = await ranged(asset(), "bytes=2-4");
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 2-4/10");
    expect(await bytes(res)).toEqual([2, 3, 4]);
  });

  it("serves an open range to the end, and a suffix", async () => {
    expect(await bytes(await ranged(asset(), "bytes=7-"))).toEqual([7, 8, 9]);
    const tail = await ranged(asset(), "bytes=-2");
    expect(tail.headers.get("content-range")).toBe("bytes 8-9/10");
    expect(await bytes(tail)).toEqual([8, 9]);
  });

  it("clamps an end past the file", async () => {
    const res = await ranged(asset(), "bytes=8-99");
    expect(res.headers.get("content-range")).toBe("bytes 8-9/10");
  });

  it("refuses a range that starts past the file", async () => {
    const res = await ranged(asset(), "bytes=10-");
    expect(res.status).toBe(416);
    expect(res.headers.get("content-range")).toBe("bytes */10");
  });

  it("passes the whole file through with Accept-Ranges", async () => {
    const res = await ranged(asset(), null);
    expect(res.status).toBe(200);
    expect(res.headers.get("accept-ranges")).toBe("bytes");
    expect(await bytes(res)).toHaveLength(10);
  });

  it("leaves a missing asset alone", async () => {
    const res = await ranged(
      new Response("gone", { status: 404 }),
      "bytes=0-1",
    );
    expect(res.status).toBe(404);
  });
});
