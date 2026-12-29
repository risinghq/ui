import { drag, model, space, RibbonGeometry } from "@risinghq/ui/space";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  type BufferGeometry,
  type Texture,
  type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { lanyard } from "./lanyard.ts";

// Vercel publishes both assets alongside the interactive Ship example.
const tag =
  "https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/5huRVDzcoDwnbgrKUo1Lzs/53b6dd7d6b4ffcdbd338fa60265949e1/tag.glb";
const fabric =
  "https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/SOT1hmCesOHxEYxL7vkoZ/c57b29c85912047c414311723320c16b/band.jpg";
const canvas = document.querySelector("canvas")!;
const status = document.querySelector("p")!;

function studio(renderer: WebGLRenderer) {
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
  const generator = new PMREMGenerator(renderer);
  const lighting = generator.fromScene(room, 0, 0.1, 100, { size: 256 });
  generator.dispose();
  panel.dispose();
  for (const light of room.children)
    (light as Mesh<PlaneGeometry, MeshBasicMaterial>).material.dispose();
  return lighting.texture;
}

// The downloadable texture uses the speaker layout. The filmed pass has venue and attendee lines.
function attendee(source: Texture) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 1024;
  const ink = sheet.getContext("2d")!;
  ink.drawImage(source.image as CanvasImageSource, 0, 0);
  ink.fillStyle = "black";
  ink.fillRect(0, 0, 506, 68);
  ink.fillRect(0, 488, 270, 264);

  ink.fillStyle = "white";
  ink.beginPath();
  ink.moveTo(32, 307);
  ink.lineTo(42, 288);
  ink.lineTo(52, 307);
  ink.fill();
  ink.font = "43px Arial";
  ink.fillText("Guillermo", 32, 528, 181);
  ink.fillText("Rauch", 32, 575, 122);

  ink.fillStyle = "#999";
  ink.font = "16px monospace";
  ink.fillText("24/MAY/23 > SAN", 32, 56);
  ink.fillText("NEW YORK CITY", 345, 56);
  ink.fillText("IN PERSON ATTENDEE", 32, 610);
  ink.fillText("TAPESTRY HALL", 32, 710);
  ink.fillText("74 GRAND AVE S", 32, 730);

  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = 16;
  return texture;
}

function weave(source: Texture) {
  const strip = document.createElement("canvas");
  strip.width = 1024;
  strip.height = 248;
  const ink = strip.getContext("2d")!;
  ink.fillStyle = "#242424";
  ink.fillRect(0, 0, 1024, 248);
  ink.globalCompositeOperation = "screen";
  ink.drawImage(source.image as CanvasImageSource, 12, -22, 800, 292);
  ink.globalCompositeOperation = "source-over";

  for (let x = 0; x < 1024; x += 4) {
    ink.fillStyle = "rgba(0,0,0,.23)";
    ink.fillRect(x, 0, 2, 248);
  }

  ink.fillStyle = "#080808";
  ink.strokeStyle = "#565656";
  ink.lineWidth = 4;
  ink.beginPath();
  ink.arc(776, 124, 35, 0, Math.PI * 2);
  ink.fill();
  ink.stroke();

  const map = new CanvasTexture(strip);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

async function start() {
  const view = space(canvas, { fov: 25, lighting: "custom" });
  if (!view) {
    status.textContent = "Enable WebGL 2 to view the interactive pass.";
    return;
  }
  const [asset, texture] = await Promise.all([
    new GLTFLoader().loadAsync(tag),
    new TextureLoader().loadAsync(fabric),
  ]);
  const card = asset.scene.getObjectByName("card") as Mesh<
    BufferGeometry,
    MeshStandardMaterial
  >;
  const metal = asset.scene.getObjectByName("clip") as Mesh;
  const original = card.material as MeshStandardMaterial;
  card.material = new MeshPhysicalMaterial({
    emissiveMap: attendee(original.map!),
    emissive: 0xffffff,
    emissiveIntensity: 1.6,
    color: 0x242424,
    roughness: 0.3,
    metalness: 0.5,
    clearcoat: 0.55,
    clearcoatRoughness: 0.15,
    envMapIntensity: 0.26,
  });
  const hardware = metal.material as MeshStandardMaterial;
  hardware.roughness = 0.2;
  hardware.envMapIntensity = 4;
  asset.scene.scale.set(2.12, 2.25, 2.25);
  asset.scene.position.set(0, -1.2, -0.05);
  const pass = model({ asset: asset.scene });

  const map = weave(texture);
  map.repeat.x = 1.6;
  map.offset.x = 0.35;
  const ribbon = new MeshBasicMaterial({
    map,
    side: DoubleSide,
    depthTest: false,
  });
  const strap = new Mesh(new RibbonGeometry(0.35), ribbon);
  strap.renderOrder = 1;
  view.controls.enabled = false;
  view.renderer.toneMapping = ACESFilmicToneMapping;
  const environment = studio(view.renderer);
  hardware.envMap = environment;
  card.material.envMap = environment;
  view.scene.add(new AmbientLight(0xffffff, 0.72));
  view.show(model({ pass, strap }));

  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas;
    view!.frame(
      4.44 * Math.max(0.57, Math.min(1, width / height)),
      [0, 0, 0],
      [0, 0, 1],
    );
  }
  new ResizeObserver(fit).observe(canvas);
  fit();
  const motion = lanyard(pass, strap.geometry, view.render);
  drag(canvas, view.camera, pass, motion.move, motion.release);
  canvas.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      motion.drop();
    }
  });
  status.hidden = true;
  motion.drop();
}

void start().catch(() => {
  status.textContent = "The badge could not load. Refresh to try again.";
});
