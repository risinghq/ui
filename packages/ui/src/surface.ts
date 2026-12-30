import {
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshPhysicalMaterial,
  RepeatWrapping,
  type MeshPhysicalMaterialParameters,
} from "three";

const finishes = {
  laminate: { roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.23 },
  steel: { color: 0xd1d3d6, metalness: 1, roughness: 0.31 },
  canvas: {
    roughness: 0.97,
    side: DoubleSide,
    sheen: 0.24,
    sheenColor: 0x999999,
  },
  bark: { roughness: 0.96 },
  foliage: { side: DoubleSide, roughness: 0.82, alphaTest: 0.4 },
};

type Pattern = "grain" | "brush" | "weave";

// Three reads relief from red, roughness from green and metalness from blue. All use the same UVs.
function imperfections(pattern: Pattern, seed: number) {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let y = 0; y < size; y++) {
    const line = noise();
    for (let x = 0; x < size; x++) {
      const grain = noise();
      const brushed = line * 0.86 + grain * 0.14;
      const thread = ((x >> 2) + (y >> 2)) % 2 ? x : y;
      const weave = (thread % 4 === 0 ? 0.08 : 0.75) + grain * 0.16;
      const value =
        pattern === "weave" ? weave : pattern === "brush" ? brushed : grain;

      const i = (y * size + x) * 4;
      data[i] = value * 255;
      data[i + 1] = 150 + value * 105;
      data[i + 2] = data[i + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

type Detail = {
  pattern: Pattern;
  seed?: number;
  repeat?: [number, number];
  strength?: number;
};

/** The material owns generated detail. Caller-supplied maps can be shared across models. */
export function surface(
  finish: keyof typeof finishes,
  options: MeshPhysicalMaterialParameters & { detail?: Detail } = {},
) {
  const { detail, ...overrides } = options;
  const material = new MeshPhysicalMaterial({
    ...finishes[finish],
    ...overrides,
  });
  if (!detail) return material;

  const texture = imperfections(detail.pattern, detail.seed ?? 1);
  texture.repeat.set(...(detail.repeat ?? [1, 1]));
  if (!material.normalMap && !material.bumpMap) {
    material.bumpMap = texture;
    material.bumpScale = detail.strength ?? 0.001;
  }
  // A GLB keeps both in one image, and the exporter can't merge a generated one with nothing.
  if (!material.roughnessMap && !material.metalnessMap)
    material.roughnessMap = material.metalnessMap = texture;
  if (material.clearcoat) material.clearcoatRoughnessMap ??= texture;
  material.addEventListener("dispose", () => texture.dispose());
  return material;
}
