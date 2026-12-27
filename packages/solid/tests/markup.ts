// The markup a view renders on the server, in a form Solid and Vue share.

import { renderToString } from "@solidjs/web";
import { createSSRApp, type VNodeChild } from "vue";
import { renderToString as renderVue } from "vue/server-renderer";

/** Attributes whose value is an id each framework makes up. */
const GENERATED =
  /^(id|for|aria-(controls|describedby|labelledby|activedescendant))$/;

/** What `@ui-sdk` writes for itself: no part that shows it needs it. */
const UNREAD = /^data-(activation-direction|loading-status|progressing)$/;
const UNREAD_PROPERTY = /--progress-value:[^;]*;?/;

/** A closed panel, which Vue keeps in the page for the browser's search. */
const CLOSED_PANEL = /<div[^>]* hidden="until-found"[^>]*>[^<]*<\/div>/g;

function attribute(name: string, value = ""): string {
  if (GENERATED.test(name)) return `${name}="#"`;
  if (name === "class")
    return `class="${value.split(/\s+/).filter(Boolean).toSorted().join(" ")}"`;
  if (name === "style")
    return `style="${value
      .replaceAll(/\s*([:;])\s*/g, "$1")
      .replace(UNREAD_PROPERTY, "")
      .replace(/;$/, "")}"`;
  return `${name}="${value}"`;
}

const TAG = /<([\w-]+)((?:\s+[^\s=>/]+(?:=(?:"[^"]*"|[^\s">]+))?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s=]+)(?:="([^"]*)"|=\S+)?/g;

/** An id nothing in the markup names is one framework's own bookkeeping. */
const isNamed = (html: string, id: string) =>
  [...html.matchAll(/ (?:for|aria-[a-z]+)="([^"]*)"/g)].some(([, ids]) =>
    ids!.split(" ").includes(id),
  );

/** One tag or text run per line, without what differs by framework alone:
 * hydration marks, attribute order, ids and spacing. */
function markup(rendered: string): string {
  const html = rendered
    .replaceAll("&#39;", "'")
    .replaceAll(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replaceAll(/(\d\.\d{3})\d+%/g, "$1%")
    .replaceAll(/<!--[\s\S]*?-->/g, "")
    .replaceAll(CLOSED_PANEL, "");
  const isPart = (name: string, value: string) => {
    if (name === "id") return isNamed(html, value);
    if (name === "aria-controls") return html.includes(` id="${value}"`);
    return name !== "_hk" && !UNREAD.test(name);
  };

  return html
    .replaceAll(TAG, (_, tag: string, attrs: string) => {
      const list = [...attrs.matchAll(ATTRIBUTE)]
        .filter(([, name, value]) => isPart(name!, value!))
        .map(([, name, value]) => attribute(name!, value))
        .filter((text) => text !== 'class=""' && text !== 'style=""')
        .toSorted();
      return `\n<${[tag, ...list].join(" ")}>`;
    })
    .replaceAll(/<\/(circle|path|input|img|line|rect)>/g, "")
    .replaceAll("</", "\n</")
    .trim();
}

export const solid = (view: () => unknown) =>
  markup(renderToString(view as never));
export const vue = async (view: () => VNodeChild) =>
  markup(await renderVue(createSSRApp({ render: view })));
