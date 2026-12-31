// Says a line to a screen reader, for work whose result has no place of its own
// on the page.

/** "alert" interrupts what is being read, "status" waits for it to end. */
type Urgency = "status" | "alert";

type Region = { element: HTMLElement; lines: string[] };

const regions = new Map<Urgency, Region>();

function regionOf(urgency: Urgency): Region {
  const known = regions.get(urgency);
  if (known?.element.isConnected) return known;

  const element = document.createElement("div");
  element.dataset.slot = "visually-hidden";
  element.setAttribute("role", urgency);
  const region = { element, lines: [] };
  regions.set(urgency, region);
  return region;
}

/** Where a new layer has to go to be usable: an open modal makes the page
 * around it inert. */
export const topmostHome = (): HTMLElement =>
  [...document.querySelectorAll<HTMLElement>("dialog:modal")].at(-1) ??
  document.body;

/** Lines said in the same frame are read out together. */
export function announce(text: string, urgency: Urgency = "status"): void {
  const { element, lines } = regionOf(urgency);
  const home = topmostHome();
  if (element.parentElement !== home) home.appendChild(element);

  lines.push(text);
  if (lines.length > 1) return;

  // A region is read out only when it changes after it is on the page.
  element.textContent = "";
  requestAnimationFrame(() => {
    element.textContent = lines.splice(0).join(". ");
  });
}
