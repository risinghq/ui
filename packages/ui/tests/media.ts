import { fileURLToPath } from "node:url";

import type { Route } from "playwright";
import { build } from "vite";

/** A `src` entry as one script that puts its exports on window.kit. */
export async function bundle(entry: string): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL(`../src/${entry}`, import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

/** A silent 8 kHz, 8-bit mono WAV, `seconds` long. */
export function silence(seconds: number): Buffer {
  const rate = 8000;
  const data = rate * seconds;
  const wav = Buffer.alloc(44 + data, 0x80);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + data, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(data, 40);
  return wav;
}

/** A 206 for the bytes `range` asks for, or the whole file. Chromium seeks
    only in a file served by byte range, as a real host does. */
export function ranged(
  file: Buffer,
  range: string | undefined,
): Parameters<Route["fulfill"]>[0] {
  const [, from, to] = /bytes=(\d+)-(\d*)/.exec(range ?? "") ?? [];
  if (from === undefined)
    return {
      contentType: "audio/wav",
      headers: { "accept-ranges": "bytes" },
      body: file,
    };
  const end = to ? Number(to) : file.length - 1;
  return {
    status: 206,
    contentType: "audio/wav",
    headers: {
      "accept-ranges": "bytes",
      "content-range": `bytes ${from}-${end}/${file.length}`,
    },
    body: file.subarray(Number(from), end + 1),
  };
}
