import {
  drag,
  model,
  space,
  studio,
  surface,
  RibbonGeometry,
} from "@risinghq/ui/space";
import {
  CanvasTexture,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  type BufferGeometry,
  type Texture,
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

  ink.globalCompositeOperation = "screen";
  ink.fillStyle = "#101010";
  ink.fillRect(0, 0, 1024, 1024);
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
  ink.fillStyle = "#101010";
  ink.fillRect(0, 0, 1024, 248);
  ink.globalCompositeOperation = "screen";
  ink.drawImage(source.image as CanvasImageSource, 12, -22, 800, 292);
  ink.globalCompositeOperation = "source-over";

  for (let x = 0; x < 1024; x += 4) {
    ink.fillStyle = "rgba(0,0,0,.23)";
    ink.fillRect(x, 0, 2, 248);
  }

  const edge = ink.createLinearGradient(0, 0, 0, 248);
  edge.addColorStop(0, "#000");
  edge.addColorStop(0.06, "transparent");
  edge.addColorStop(0.94, "transparent");
  edge.addColorStop(1, "#000");
  ink.fillStyle = edge;
  ink.fillRect(0, 0, 1024, 248);
  ink.strokeStyle = "#484848";
  ink.lineWidth = 3;
  ink.setLineDash([10, 6]);
  ink.strokeRect(-8, 12, 1040, 224);
  ink.setLineDash([]);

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
  const view = space(canvas, { fov: 25, lighting: studio });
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
  const envMap = view.scene.environment;
  card.material = surface("laminate", {
    map: attendee(original.map!),
    detail: { pattern: "grain", repeat: [5, 5], strength: 0.00075 },
    envMap,
    envMapIntensity: 0.12,
    specularIntensity: 0.22,
    clearcoat: 0.38,
  });
  const metalSource = metal.material;
  const hardware = surface("steel", {
    detail: { pattern: "brush", repeat: [2, 6], strength: 0.0004 },
    envMap,
    color: 0x393939,
    envMapIntensity: 2.6,
  });
  asset.scene.traverse((part) => {
    if (part instanceof Mesh && part.material === metalSource)
      part.material = hardware;
  });
  asset.scene.scale.set(2.12, 2.25, 2.25);
  asset.scene.position.set(0, -1.2, -0.05);
  const pass = model({ asset: asset.scene });

  const map = weave(texture);
  map.repeat.x = 1.6;
  map.offset.x = 0.35;
  const ribbon = surface("canvas", {
    map,
    detail: { pattern: "weave", repeat: [12, 2], strength: 0.0016 },
    envMap,
    envMapIntensity: 0.1,
    specularIntensity: 0.14,
    sheen: 0.11,
  });
  const strap = new Mesh(new RibbonGeometry(0.35), ribbon);
  strap.renderOrder = 1;
  view.controls.enabled = false;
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
