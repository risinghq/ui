import { FRAGMENT, VERTEX } from "./shader.ts";

export type Uniforms = {
  stage: number;
  time: number;
  ripple: [number, number];
  wave: number;
  ior: number;
};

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

/**
 * One WebGL2 context renders every view: browsers cap live contexts per page,
 * and the views share one program. Each view is drawn into the bottom-left
 * corner of this canvas and copied out with drawImage in the same task.
 */
export function createRenderer() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "program link failed");
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const loc = {
    res: at("u_res"),
    time: at("u_time"),
    stage: at("u_stage"),
    ripple: at("u_ripple"),
    wave: at("u_wave"),
    ior: at("u_ior"),
  };

  /** Renders one view and copies it into `target`, sized to match `text`. */
  function draw(
    target: HTMLCanvasElement,
    text: HTMLCanvasElement,
    u: Uniforms,
  ) {
    const { width: w, height: h } = text;
    if (canvas.width < w || canvas.height < h) {
      canvas.width = Math.max(canvas.width, w);
      canvas.height = Math.max(canvas.height, h);
    }
    gl!.viewport(0, 0, w, h);
    gl!.texImage2D(
      gl!.TEXTURE_2D,
      0,
      gl!.RGBA,
      gl!.RGBA,
      gl!.UNSIGNED_BYTE,
      text,
    );
    gl!.uniform2f(loc.res, w, h);
    gl!.uniform1f(loc.time, u.time);
    gl!.uniform1i(loc.stage, u.stage);
    gl!.uniform2f(loc.ripple, u.ripple[0], u.ripple[1]);
    gl!.uniform1f(loc.wave, u.wave);
    gl!.uniform1f(loc.ior, u.ior);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (target.width !== w || target.height !== h) {
      target.width = w;
      target.height = h;
    }
    target
      .getContext("2d")
      ?.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
  }

  return { draw };
}
