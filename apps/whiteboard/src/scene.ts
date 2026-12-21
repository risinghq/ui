import type { CanvasScene } from "@risinghq/ui/canvas";

const KEY = "whiteboard";
const EMPTY: CanvasScene = { shapes: [] };

function parse(text: string): CanvasScene {
  const data = JSON.parse(text) as Partial<CanvasScene>;
  if (!Array.isArray(data?.shapes)) throw new Error("not a whiteboard");
  return { shapes: data.shapes };
}

/** The drawing this browser kept, or an empty one. */
export function load(): CanvasScene {
  try {
    const text = localStorage.getItem(KEY);
    return text ? parse(text) : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function store(scene: CanvasScene) {
  localStorage.setItem(KEY, JSON.stringify(scene));
}

export function save(scene: CanvasScene) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(scene, null, 2)], { type: "application/json" }),
  );
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: "Whiteboard.json",
  });
  link.click();
  URL.revokeObjectURL(url);
}

/** Asks for a saved file. Resolves undefined when none is picked. */
export function open(): Promise<CanvasScene | undefined> {
  const input = Object.assign(document.createElement("input"), {
    type: "file",
    accept: ".json,application/json",
  });
  return new Promise((resolve, reject) => {
    input.addEventListener("cancel", () => resolve(undefined));
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return resolve(undefined);
      file.text().then(parse).then(resolve, reject);
    });
    input.click();
  });
}
