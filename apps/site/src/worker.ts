/** Static assets answer a Range request with the whole file. Chromium
    cannot seek media served that way, and Safari does not play video. Media
    paths come through here, which cuts the asset to the requested bytes. */

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

/** The response for `range` out of a full 200 `asset`: a 206 slice, a 416
    when no byte of it exists, or the asset itself with Accept-Ranges. */
export async function ranged(
  asset: Response,
  range: string | null,
): Promise<Response> {
  const headers = new Headers(asset.headers);
  headers.set("accept-ranges", "bytes");
  const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? "");
  if (asset.status !== 200 || !match || (!match[1] && !match[2]))
    return new Response(asset.body, { status: asset.status, headers });
  const body = new Uint8Array(await asset.arrayBuffer());
  const size = body.length;
  const [from, to] = match[1]
    ? [
        Number(match[1]),
        match[2] ? Math.min(Number(match[2]), size - 1) : size - 1,
      ]
    : [Math.max(size - Number(match[2]), 0), size - 1];
  if (from >= size || from > to) {
    headers.set("content-range", `bytes */${size}`);
    headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${from}-${to}/${size}`);
  headers.set("content-length", String(to - from + 1));
  return new Response(body.subarray(from, to + 1), { status: 206, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return ranged(
      await env.ASSETS.fetch(request),
      request.headers.get("range"),
    );
  },
};
