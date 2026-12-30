import {
  ACESFilmicToneMapping,
  AmbientLight,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type WebGLRenderer,
} from "three";

export type Lighting = (scene: Scene, renderer: WebGLRenderer) => () => void;

/** Soft light panels around the model. The panels stay invisible behind it. */
export function studio(strength = 0.45): Lighting {
  return (scene, renderer) => lightStudio(scene, renderer, strength);
}

function lightStudio(scene: Scene, renderer: WebGLRenderer, strength: number) {
  const room = new Scene();
  const panel = new PlaneGeometry();
  function strip(
    x: number,
    y: number,
    z: number,
    power: number,
    width: number,
    angle = 0,
  ) {
    const material = new MeshBasicMaterial({ side: DoubleSide });
    material.color.multiplyScalar(power);
    const light = new Mesh(panel, material);
    light.position.set(x, y, z);
    light.rotation.set(0, angle, Math.PI / 3);
    light.scale.set(100, width, 1);
    room.add(light);
  }

  strip(0, -1, 5, 2, 0.1);
  strip(-1, -1, 1, 3, 0.1);
  strip(1, 1, 1, 3, 0.1);
  strip(-10, 0, 14, 10, 10, Math.PI / 2);
  strip(6, 1, -3, 4, 2, Math.PI / 2);

  const generator = new PMREMGenerator(renderer);
  const lighting = generator.fromScene(room, 0, 0.1, 100, { size: 256 });
  generator.dispose();
  panel.dispose();
  for (const light of room.children)
    (light as Mesh<PlaneGeometry, MeshBasicMaterial>).material.dispose();

  const key = new DirectionalLight(0xfff8ed, 2.6 * strength);
  key.position.set(-5, 6, 4);
  const fill = new AmbientLight(0xe4efff, 2.55 * strength);
  scene.add(key, fill);
  scene.environment = lighting.texture;
  scene.environmentIntensity = strength;
  renderer.toneMapping = ACESFilmicToneMapping;
  return () => {
    scene.remove(key, fill);
    scene.environment = null;
    lighting.dispose();
  };
}

/**
 * Fit shadows to a static subject standing at the origin. Refresh after alpha maps load.
 * A strength under 1 dims the day, so a light in the model shows.
 */
export function daylight(height: number, strength = 1): Lighting {
  if (!(height > 0 && Number.isFinite(height)))
    throw new RangeError("Supply a positive subject height");
  return (scene, renderer) => {
    const sky = new HemisphereLight(0xdceaff, 0xf3cd91, 1.65 * strength);
    const sun = new DirectionalLight(0xffefd0, 3.2 * strength);
    sun.position.set(-0.64, 2, 0.72).multiplyScalar(height);
    sun.target.position.y = height / 2;
    scene.add(sky, sun, sun.target);

    const { shadow } = sun;
    const half = height * 0.68;
    Object.assign(shadow.camera, {
      left: -half,
      right: half,
      top: half,
      bottom: -half,
      near: height * 0.05,
      far: height * 4,
    });
    shadow.camera.updateProjectionMatrix();
    shadow.mapSize.set(1024, 1024);
    shadow.normalBias = height * 0.0018;
    shadow.bias = -0.00035;
    shadow.radius = 2;
    sun.castShadow = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    return () => {
      scene.remove(sky, sun, sun.target);
      shadow.dispose();
    };
  };
}
