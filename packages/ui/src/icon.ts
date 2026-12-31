/** An icon as lucide ships it: the child elements of a 24 by 24 stroke SVG. */
export type IconNode = [
  tag: string,
  attrs: Record<string, string | number | undefined>,
][];

const escape = (value: string) =>
  value.replaceAll(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The SVG children of `node` as markup. */
export function iconMarkup(node: IconNode): string {
  return node
    .map(([tag, attrs]) => {
      const pairs = Object.entries(attrs)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => ` ${k}="${escape(String(v))}"`)
        .join("");
      return `<${tag}${pairs}/>`;
    })
    .join("");
}
