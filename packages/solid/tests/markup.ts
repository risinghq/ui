// The markup a view renders on the server, in a form the frameworks share.

import { renderToString } from "@solidjs/web";
import type { Component } from "svelte";
import { render as renderSvelte } from "svelte/server";
import { createSSRApp, type VNodeChild } from "vue";
import { renderToString as renderVue } from "vue/server-renderer";

/** Attributes whose value is an id each framework makes up. */
const GENERATED =
  /^(id|for|popovertarget|aria-(controls|describedby|labelledby|activedescendant))$/;

/** The name that ties a panel to its button, made from such an id. */
const ANCHOR = /((?:position-anchor|anchor-name)):--[^;]+/g;

/** What `@ui-sdk` writes for itself: no part that shows it needs it. */
const UNREAD = /^data-(activation-direction|loading-status|progressing)$/;

/** What Svelte writes to catch a picture that fails before the page is alive. */
const SVELTE_CATCH = / on(?:load|error)="this\.__e=event"/g;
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
      .replaceAll(ANCHOR, "$1:--#")
      .split(";")
      .filter(Boolean)
      .toSorted()
      .join(";")}"`;
  return `${name}="${value}"`;
}

const TAG = /<([\w-]+)((?:\s+[^\s=>/]+(?:=(?:"[^"]*"|[^\s">]+))?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s=]+)(?:="([^"]*)"|=\S+)?/g;

/** An id nothing in the markup names is one framework's own bookkeeping. */
const isNamed = (html: string, id: string) =>
  [...html.matchAll(/ (?:for|aria-[a-z]+)="([^"]*)"/g)].some(([, ids]) =>
    ids!.split(" ").includes(id),
  );

/** A space beside one of these is not seen. */
const BLOCK =
  "address|article|aside|audio|blockquote|canvas|dd|details|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|legend|li|main|menu|nav|ol|option|p|path|pre|rect|circle|g|line|section|summary|table|tbody|td|template|tfoot|th|thead|tr|ul|video";
const SPACE_BY_BLOCK = new RegExp(
  `\\s+(?=</?(?:${BLOCK})\\b)|(</?(?:${BLOCK})\\b(?:"[^"]*"|[^">])*>)\\s+`,
  "g",
);

/** Radios without a name of their own get a made-up one, kept out of forms. */
const OUT_OF_FORM = /^form(="")?$/;

/** An input nobody sees, which `@ui-sdk` puts in the control or beside it. */
const HIDDEN_INPUT = /<input[^>]* type="hidden"[^>]*>/g;

/** One tag or text run per line, without what differs by framework alone:
 * hydration marks, the order of attributes and styles, ids, spacing and where
 * hidden inputs are. */
function markup(rendered: string): string {
  const html = rendered
    .replaceAll(' xmlns="http://www.w3.org/2000/svg"', "")
    .replaceAll("&#39;", "'")
    .replaceAll(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replaceAll(/(\d\.\d{3})\d+%/g, "$1%")
    .replaceAll(/<!--[\s\S]*?-->/g, "")
    .replaceAll(CLOSED_PANEL, "")
    .replaceAll(SVELTE_CATCH, "")
    .replaceAll(/\s+/g, " ")
    .replaceAll(SPACE_BY_BLOCK, "$1");
  const isPart = (name: string, value: string) => {
    if (name === "id") return isNamed(html, value);
    if (name === "aria-controls") return html.includes(` id="${value}"`);
    return name !== "_hk" && !UNREAD.test(name);
  };

  const hidden = html.match(HIDDEN_INPUT) ?? [];

  return [html.replaceAll(HIDDEN_INPUT, ""), ...hidden]
    .join("")
    .replaceAll(TAG, (_, tag: string, attrs: string) => {
      const written = [...attrs.matchAll(ATTRIBUTE)];
      const hasMadeUpName = written.some(([text]) => OUT_OF_FORM.test(text));
      const list = written
        .filter(([, name, value]) => isPart(name!, value!))
        .filter(([, name]) => !(hasMadeUpName && name === "name"))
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
export const svelte = async (view: Component) =>
  markup((await renderSvelte(view)).body);
