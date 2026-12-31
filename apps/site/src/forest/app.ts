import { daylight, space } from "@risinghq/ui/space";

import { atlas, type District } from "./atlas.ts";
import { neighbourhood } from "./model.ts";
import { nursery } from "./specimen.ts";

const root = document.querySelector<HTMLElement>(".ui-space-view")!;
const canvas = root.querySelector("canvas")!;
const select = root.querySelector("select")!;
const details = root.querySelector("p")!;
const toggle = root.querySelector("#switch")!;

function failure() {
  details.textContent =
    "Couldn’t open the atlas. Check your connection and WebGL support, then refresh.";
}

async function start() {
  const viewer = space(canvas, { lighting: daylight(12) });
  if (!viewer) {
    details.textContent = "Open this atlas in a browser with WebGL 2 enabled.";
    select.hidden = true;
    root.querySelector("nav")!.hidden = true;
    return;
  }
  const view = viewer;
  const specimen = nursery(view.refreshShadows);
  const city = await atlas();
  select.replaceChildren(...city.zones.map(([name]) => new Option(name)));
  let data: District;
  let tree = 0;
  let map: ReturnType<typeof neighbourhood> | undefined;

  function reset() {
    if (map) view.frame(data.span * 12, [0, 0, 0], [0.32, 1, 0.62]);
    else view.frame(13, [0, 5.5, 0], [0, 0.12, 1]);
  }

  function draw() {
    const record = data.trees[tree]!;
    const [name, family] = city.types[record[2]]!;
    if (map) {
      view.show(map.group);
      details.textContent = `${data.trees.length} street trees · Select a crown to inspect`;
    } else {
      const grown = specimen(record, name, family);
      view.show(grown.tree);
      details.textContent = `${record[4]} · ${record[3]} cm trunk · about ${Math.round(grown.metres)} m tall (estimate) · The pole is 2 m`;
    }
    reset();

    root.querySelector("h1")!.textContent = map ? select.value : name;
    root.querySelector("small")!.textContent = map
      ? "Neighbourhood sample"
      : `Tree ${tree + 1} / ${data.trees.length}`;
    toggle.textContent = map ? "Tree" : "Neighbourhood";
    canvas.setAttribute(
      "aria-label",
      map ? "3D neighbourhood. Select a tree." : "3D illustration of " + name,
    );
  }

  function inspect(index: number) {
    map = undefined;
    tree = (index + data.trees.length) % data.trees.length;
    draw();
  }

  async function load() {
    select.disabled = true;
    try {
      data = await city.district(select.selectedIndex);
      tree = 0;
      if (map) map = neighbourhood(data);
      draw();
      for (const button of root.querySelectorAll("button"))
        button.disabled = false;
    } finally {
      select.disabled = false;
    }
  }

  select.addEventListener("change", () => void load().catch(failure));
  toggle.addEventListener("click", () => {
    map = map ? undefined : neighbourhood(data);
    draw();
  });
  root
    .querySelector("#previous")!
    .addEventListener("click", () => inspect(tree - 1));
  root
    .querySelector("#next")!
    .addEventListener("click", () => inspect(tree + 1));
  root.querySelector("#reset")!.addEventListener("click", reset);

  let down: [x: number, y: number] = [0, 0];
  canvas.addEventListener("pointerdown", (event) => {
    down = [event.clientX, event.clientY];
  });
  canvas.addEventListener("click", (event) => {
    if (
      !map ||
      Math.hypot(event.clientX - down[0], event.clientY - down[1]) > 5
    )
      return;
    const hit = view.pick(event.clientX, event.clientY);
    if (hit?.object === map.trees && hit.instanceId !== undefined)
      inspect(hit.instanceId);
  });
  await load();
}

void start().catch(failure);
