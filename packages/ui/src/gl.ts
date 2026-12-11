// One offscreen WebGL2 context serves every scene on the page. Browsers cap
// live contexts per page (about 16) and drop the oldest past it, so a page of
// figures cannot give each its own. A scene renders into the bottom-left
// corner of the shared canvas and present() copies that into its own 2D
// canvas in the same task.
//
// Programs, buffers and textures are cached by key and looked up on every
// draw. A lost context clears the caches, so after the restore the next draw
// rebuilds them and no scene holds a dead handle.

import { wake } from "./clock.ts";

export type Shared = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
};

let shared: Shared | null | undefined;
const programs = new Map<string, WebGLProgram>();
const textures = new Map<string, WebGLTexture>();
let triangle: WebGLBuffer | null = null;

function forget() {
  programs.clear();
  textures.clear();
  triangle = null;
}

/** The page's shared WebGL2 context, or null when the browser has none. */
export function sharedGL(): Shared | null {
  if (shared !== undefined) return shared;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) return (shared = null);
  canvas.addEventListener("webglcontextlost", (e) => {
    // Without preventDefault the browser never restores the context.
    e.preventDefault();
    forget();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    forget();
    wake();
  });
  return (shared = { gl, canvas });
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("createShader failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader compile failed");
  }
  return shader;
}

/** The linked program for `key`, built on first use and after a restore. */
export function program(
  gl: WebGL2RenderingContext,
  key: string,
  vertex: string,
  fragment: string,
): WebGLProgram {
  let p = programs.get(key);
  if (p) return p;
  p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) ?? "program link failed");
  }
  programs.set(key, p);
  return p;
}

/** A clamped, linear texture for `key`, bound to unit 0. */
export function texture(gl: WebGL2RenderingContext, key: string): WebGLTexture {
  let t = textures.get(key);
  if (!t) {
    t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(key, t);
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  return t;
}

/** Deletes the texture for `key`, when a scene unmounts. */
export function dropTexture(gl: WebGL2RenderingContext, key: string) {
  const t = textures.get(key);
  if (t && !gl.isContextLost()) gl.deleteTexture(t);
  textures.delete(key);
}

/** The vertex shader for fullscreen() draws; it passes `a_pos` through. */
export const FULLSCREEN_VERTEX = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

/** Draws one triangle that covers the viewport with `p`. */
export function fullscreen(gl: WebGL2RenderingContext, p: WebGLProgram) {
  if (!triangle) {
    triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  const pos = gl.getAttribLocation(p, "a_pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** Grows the shared canvas to hold w×h and sets the viewport to that corner. */
export function viewport(s: Shared, w: number, h: number) {
  if (s.canvas.width < w || s.canvas.height < h) {
    s.canvas.width = Math.max(s.canvas.width, w);
    s.canvas.height = Math.max(s.canvas.height, h);
  }
  s.gl.viewport(0, 0, w, h);
}

/** Copies the w×h corner the last draw filled into `target`. */
export function present(s: Shared, target: HTMLCanvasElement) {
  const { width: w, height: h } = target;
  target
    .getContext("2d")
    ?.drawImage(s.canvas, 0, s.canvas.height - h, w, h, 0, 0, w, h);
}
