/**
 * Finds words set in a typeface the page never loaded, which each device then
 * shows in a different one. An SVG label or a button that names its own family
 * is the usual case. Text the page leaves to the system on purpose is skipped.
 *
 * Runs in the page, so it uses nothing from outside its own body.
 */
export function findFallbackText(): string[] {
  const SYSTEM_FAMILY = /^(system-ui|-apple-system|ui-[a-z-]+|monospace)$/;

  const unquoted = (family: string) =>
    family.trim().replaceAll(/^["']|["']$/g, "");
  const loaded = new Set(
    [...document.fonts]
      .filter((face) => face.status === "loaded")
      .map((face) => unquoted(face.family)),
  );
  // A page with no font at all has a defect of its own.
  if (!loaded.size) return [];

  const ownText = (el: Element) =>
    [...el.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
  const firstFamily = (el: Element) =>
    unquoted(getComputedStyle(el).fontFamily.split(",")[0]!);

  const fallen = [...document.body.querySelectorAll("*")].filter((el) => {
    if (!/[\p{L}\p{N}]/u.test(ownText(el))) return false;
    if (el.closest("script, style, option, title, desc, defs")) return false;
    if (
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      return false;

    const family = firstFamily(el);
    return !loaded.has(family) && !SYSTEM_FAMILY.test(family);
  });
  if (!fallen.length) return [];

  const quoted = [
    ...new Set(
      fallen.map((el) => `"${ownText(el).slice(0, 32)}" (${firstFamily(el)})`),
    ),
  ]
    .slice(0, 4)
    .join(", ");
  return [
    `text in a typeface the page did not load: ${quoted}; set it in one it did`,
  ];
}
