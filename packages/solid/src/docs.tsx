// A documentation site: a header with search and the reader's look, a sidebar
// of page groups, a page with its pager and contents, and the blocks between
// its prose: link cards, code, examples, demos and swatches. DocsHeader is the
// one part that needs the browser: hydrate it, and render the rest static
// inside an AppShell.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/tabs.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/docs.css";
import { contents } from "@risinghq/ui/contents";
import { fitExamples } from "@risinghq/ui/theme/docs";
import { startShell } from "@risinghq/ui/theme/shell";
import type { JSX } from "@solidjs/web";
import type { CommandData } from "@ui-sdk/solid/command";
import { createSignal, For, onSettled, Show, type ParentProps } from "solid-js";

import { Button } from "./button.tsx";
import { SegmentedControl, type Choice } from "./choice.tsx";
import { Contents } from "./contents.tsx";
import {
  ContextSelect,
  MotionToggle,
  SchemeToggle,
  ThemeSelect,
} from "./prefs.tsx";
import { Search } from "./search.tsx";
import {
  AppHeader,
  Logo,
  Sidebar,
  SidebarLink,
  SidebarSection,
} from "./shell.tsx";

export type DocsLink = { title: string; href: string };
export type DocsGroup = { title: string; pages: DocsLink[] };
export type DocsHeading = { depth: number; slug: string; text: string };

export type DocsHeaderProps = {
  /** The site's name, beside the logo mark. */
  name: string;
  search: CommandData;
  /** Shown while the search is empty. */
  suggestions?: CommandData;
  /** Offers the size context select, for a kit that documents both. */
  contexts?: boolean;
  repository?: string;
};

export function DocsHeader(props: DocsHeaderProps) {
  onSettled(() => {
    startShell();
    fitExamples();
    const toc = document.querySelector<HTMLElement>(".ui-doc-toc");
    return toc ? contents(toc) : undefined;
  });
  return (
    <AppHeader>
      <Logo href="/">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1" y="1" width="14" height="14" rx="3" />
        </svg>
        {props.name}
      </Logo>
      <div class="ui-app-actions">
        <Search
          items={props.search}
          emptyItems={props.suggestions}
          placeholder="Search the docs"
        />
        <Show when={props.contexts}>
          <ContextSelect />
        </Show>
        <ThemeSelect />
        <SchemeToggle />
        <MotionToggle />
        <Show when={props.repository}>
          {(href) => (
            <a
              class="ui-docs-repository"
              data-slot="button"
              data-size="sm"
              href={href()}
            >
              GitHub
            </a>
          )}
        </Show>
      </div>
    </AppHeader>
  );
}

export function DocsSidebar(props: { groups: DocsGroup[]; current: string }) {
  return (
    <Sidebar aria-label="Contents">
      <For each={props.groups}>
        {(group) => (
          <SidebarSection title={group.title}>
            <For each={group.pages}>
              {(page) => (
                <SidebarLink
                  href={page.href}
                  current={page.href === props.current}
                >
                  {page.title}
                </SidebarLink>
              )}
            </For>
          </SidebarSection>
        )}
      </For>
    </Sidebar>
  );
}

export type DocsPageProps = ParentProps<{
  group: string;
  title: string;
  lead?: string;
  /** A line in small print under the lead, such as the page's byte cost. */
  note?: string;
  prev?: DocsLink;
  next?: DocsLink;
  /** The page's h2 and h3; the contents column shows from two. */
  headings?: DocsHeading[];
}>;

export function DocsPage(props: DocsPageProps) {
  const headings = () => props.headings ?? [];
  return (
    <div class="ui-doc-page">
      <article class="ui-doc">
        <p class="ui-doc-group">{props.group}</p>
        <h1>{props.title}</h1>
        <Show when={props.lead}>
          <p class="ui-lead">{props.lead}</p>
        </Show>
        <Show when={props.note}>
          <p class="ui-doc-note">{props.note}</p>
        </Show>
        {props.children}
        <Pager prev={props.prev} next={props.next} />
      </article>
      <Show when={headings().length >= 2}>
        <Toc headings={headings()} />
      </Show>
    </div>
  );
}

function Pager(props: { prev?: DocsLink; next?: DocsLink }) {
  return (
    <nav class="ui-doc-pager" aria-label="Previous and next page">
      <Show when={props.prev} fallback={<span />}>
        {(page) => (
          <a href={page().href} rel="prev">
            <small>Previous</small>
            {page().title}
          </a>
        )}
      </Show>
      <Show when={props.next}>
        {(page) => (
          <a href={page().href} rel="next">
            <small>Next</small>
            {page().title}
          </a>
        )}
      </Show>
    </nav>
  );
}

// DocsHeader marks the current heading, since the page renders static.
function Toc(props: { headings: DocsHeading[] }) {
  return (
    <Contents
      class="ui-doc-toc"
      items={props.headings.map((heading) => ({
        href: `#${heading.slug}`,
        label: heading.text,
        level: heading.depth === 3 ? 3 : 2,
      }))}
    />
  );
}

export type LinkCard = {
  href: string;
  title: string;
  text: string;
  /** A short label on the card's bottom edge, such as a category. */
  tag?: string;
};

/** Linked cards in one ruled panel; a short last row stretches to fill. */
export function LinkCards(props: { items: LinkCard[] }) {
  return (
    <ul class="ui-link-cards">
      <For each={props.items}>
        {(card) => (
          <li>
            <a href={card.href}>
              <strong>{card.title}</strong>
              {card.text}
              <Show when={card.tag}>
                <small>{card.tag}</small>
              </Show>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}

/** Code longer than this many lines starts collapsed. */
const OPEN_LINES = 24;

export type ExampleProps = {
  /** The source the preview runs, shown under it. */
  code: string;
  /** The file name over the code. */
  file?: string;
  /** Markup placed in the page as the preview. */
  html?: string;
  /** A full page in a browser frame, laid out against its own viewport and
   * scaled to the column by fitExamples. Used when there is no `html`. */
  src?: string;
  title?: string;
};

/** A live preview over the source that draws it. */
export function Example(props: ExampleProps) {
  const open = () => props.code.split("\n").length <= OPEN_LINES;
  return (
    <div class="ui-example">
      <Show
        when={props.html}
        fallback={
          <>
            <div class="ui-example-bar">
              <span>{props.src}</span>
              <a href={props.src}>Open full page</a>
            </div>
            <div class="ui-example-viewport">
              {/* The frame shows a page of the same site, whose module
                  scripts and stored shell state need its own origin; a
                  sandbox with scripts and same-origin adds no protection. */}
              {/* oxlint-disable-next-line react/iframe-missing-sandbox */}
              <iframe
                class="ui-example-frame"
                src={props.src}
                title={props.title}
                loading="lazy"
              />
            </div>
          </>
        }
      >
        {(html) => <div class="ui-example-preview" innerHTML={html()} />}
      </Show>
      <details class="ui-example-code" open={open()}>
        <summary>
          <span>{props.file ?? "Code"}</span>
        </summary>
        <pre tabindex="0">
          <code>{props.code}</code>
        </pre>
      </details>
    </div>
  );
}

/** Live components under a label bar that names them. */
export function Demo(props: ParentProps<{ title: string }>) {
  return (
    <section class="ui-demo">
      <h3>{props.title}</h3>
      {props.children}
    </section>
  );
}

/** Copies `text` to the clipboard and says so for a moment. */
export function CopyButton(props: { text: string }) {
  // The time of the last copy; a reset only clears the copy that scheduled it,
  // so a second click keeps the label for its own full interval.
  const [copied, setCopied] = createSignal(0);
  const copy = async () => {
    await navigator.clipboard.writeText(props.text);
    const at = performance.now();
    setCopied(at);
    setTimeout(() => setCopied((c) => (c === at ? 0 : c)), 1500);
  };
  return (
    <Button variant="ghost" size="sm" onClick={copy}>
      {copied() ? "Copied" : "Copy"}
    </Button>
  );
}

export type PlaygroundProps = {
  /** The live effect. */
  stage: JSX.Element;
  /** Fields bound to the effect's options. */
  controls: JSX.Element;
  /** Names the form that holds the controls. */
  label: string;
  /** Puts every control back to its first value. */
  onReset: () => void;
  /** The source that draws the effect as the controls set it. */
  code: string;
  /** Languages the code can be shown in. */
  languages: Choice[];
  language: string;
  onLanguageChange: (language: string) => void;
};

/** A live effect beside its controls, over the code that draws it. */
export function Playground(props: PlaygroundProps) {
  return (
    <div class="ui-playground">
      <div class="ui-playground-stage">{props.stage}</div>
      <form
        class="ui-playground-controls"
        aria-label={props.label}
        onSubmit={(e) => e.preventDefault()}
      >
        {props.controls}
        <Button size="sm" onClick={() => props.onReset()}>
          Reset
        </Button>
      </form>
      <div class="ui-playground-code">
        <div class="ui-playground-bar">
          <SegmentedControl
            aria-label="Language"
            options={props.languages}
            value={props.language}
            onValueChange={(v) => v && props.onLanguageChange(v)}
          />
          <CopyButton text={props.code} />
        </div>
        <pre tabindex="0">
          <code>{props.code}</code>
        </pre>
      </div>
    </div>
  );
}

const BRAND_ROLES = [
  "surface",
  "surface-raised",
  "surface-sunken",
  "border",
  "border-strong",
  "fg",
  "fg-muted",
  "fg-subtle",
  "primary",
  "accent",
  "accent-fill",
  "accent-soft",
  "success",
  "warning",
  "danger",
];
const BRAND_SCALES: [name: string, steps: number][] = [
  ["accent", 12],
  ["neutral", 12],
  ["chart", 6],
];
const BRAND_TYPE: [role: string, sample: string][] = [
  ["display", "Ship the quiet parts"],
  ["title", "A heading for a section"],
  ["subtitle", "A heading inside a card"],
  ["body", "Body copy sits at the base size and line height."],
  ["muted", "Muted text explains a field or a figure."],
  ["eyebrow", "Group label"],
  ["mono", "bun add @risinghq/ui"],
];
const BRAND_RADII = [
  "radius-control-sm",
  "radius-control",
  "radius-field",
  "radius-chip",
  "radius-tab",
  "radius-card",
  "radius-shell",
];
const BRAND_SURFACES = ["card", "raised", "sunken", "popover", "modal"];
const BRAND_EASES = ["ease-out", "ease-in", "ease-in-out", "ease-spring"];
const BRAND_SPACE = [1, 2, 3, 4, 6, 8, 12, 16, 24];

/** A section of the brand sheet: a label beside its specimens. */
function BrandRow(props: ParentProps<{ title: string }>) {
  return (
    <section class="ui-brand-row">
      <h3>{props.title}</h3>
      <div>{props.children}</div>
    </section>
  );
}

/**
 * The page's brand drawn from its tokens: colour, type, shape, surfaces,
 * controls, motion and spacing. It reads the cascade where it is placed, so a
 * project that mounts it shows its own tokens.
 */
export function BrandSheet() {
  return (
    <div class="ui-brand-sheet">
      <BrandRow title="Colour">
        <Swatches roles={BRAND_ROLES} />
        <Scales />
      </BrandRow>
      <BrandRow title="Type">
        <TypeRoles />
      </BrandRow>
      <BrandRow title="Shape">
        <Radii />
      </BrandRow>
      <BrandRow title="Surfaces">
        <SurfaceTiles />
      </BrandRow>
      <BrandRow title="Controls">
        <div class="ui-brand-controls" inert>
          <div class="ui-cluster">
            <button data-slot="button" data-variant="primary">
              Save
            </button>
            <button data-slot="button">Cancel</button>
            <button data-slot="button" data-variant="outline">
              Export
            </button>
            <button data-slot="button" data-variant="ghost">
              Skip
            </button>
            <button data-slot="button" data-variant="danger">
              Delete
            </button>
          </div>
          <div class="ui-cluster">
            <button data-slot="button" data-size="sm">
              Small
            </button>
            <button data-slot="button">Default</button>
            <button data-slot="button" data-size="lg">
              Large
            </button>
          </div>
          <div class="ui-cluster">
            <input data-slot="input" placeholder="Search invoices" />
            <span data-slot="checkbox" data-checked>
              <span data-slot="checkbox-indicator" data-checked />
            </span>
            <span data-slot="switch" data-checked>
              <span data-slot="switch-thumb" data-checked />
            </span>
          </div>
          <div data-slot="tabs-list">
            <button data-slot="tabs-tab" data-selected>
              Overview
            </button>
            <button data-slot="tabs-tab">Activity</button>
            <button data-slot="tabs-tab">Settings</button>
          </div>
          <ul class="ui-brand-nav">
            <li aria-current="page">Invoices</li>
            <li>Customers</li>
          </ul>
          <div class="ui-cluster">
            <span data-slot="badge">Draft</span>
            <span data-slot="badge" data-tone="accent">
              New
            </span>
            <span data-slot="badge" data-tone="success">
              Paid
            </span>
            <span data-slot="badge" data-tone="warning">
              Overdue
            </span>
            <span data-slot="badge" data-tone="danger">
              Failed
            </span>
          </div>
        </div>
      </BrandRow>
      <BrandRow title="Motion">
        <Eases />
      </BrandRow>
      <BrandRow title="Spacing">
        <SpaceSteps />
      </BrandRow>
    </div>
  );
}

/** The accent, neutral and chart scales, one swatch per step. */
export function Scales() {
  return (
    <For each={BRAND_SCALES}>
      {([name, steps]) => (
        <ol class="ui-brand-scale" aria-label={`${name} scale`}>
          <For each={Array.from({ length: steps }, (_, i) => i + 1)}>
            {(step) => (
              <li style={{ "--swatch": `var(--${name}-${step})` }}>
                <code>{step}</code>
              </li>
            )}
          </For>
        </ol>
      )}
    </For>
  );
}

/** A sample line in each type role. */
export function TypeRoles() {
  return (
    <dl class="ui-brand-type">
      <For each={BRAND_TYPE}>
        {([role, sample]) => (
          <>
            <dt>{role}</dt>
            <dd data-role={role}>{sample}</dd>
          </>
        )}
      </For>
    </dl>
  );
}

/** A tile in each component radius. */
export function Radii() {
  return (
    <ul class="ui-brand-tiles">
      <For each={BRAND_RADII}>
        {(radius) => (
          <li style={{ "--tile-radius": `var(--${radius})` }}>
            <code>{radius}</code>
          </li>
        )}
      </For>
    </ul>
  );
}

/** A tile in each surface material. */
export function SurfaceTiles() {
  return (
    <ul class="ui-brand-tiles">
      <For each={BRAND_SURFACES}>
        {(surface) => (
          <li data-surface={surface}>
            <code>{surface}</code>
          </li>
        )}
      </For>
    </ul>
  );
}

/** A dot per easing token that crosses its track on hover or focus. */
export function Eases(props: { names?: string[] }) {
  return (
    <ul class="ui-brand-motion" tabindex="0" aria-label="Easing curves">
      <For each={props.names ?? BRAND_EASES}>
        {(ease) => (
          <li style={{ "--track-ease": `var(--${ease})` }}>
            <code>{ease}</code>
          </li>
        )}
      </For>
    </ul>
  );
}

/** A bar per spacing step. */
export function SpaceSteps() {
  return (
    <ul class="ui-brand-space">
      <For each={BRAND_SPACE}>
        {(step) => (
          <li style={{ "--step": `var(--space-${step})` }}>
            <code>{step}</code>
          </li>
        )}
      </For>
    </ul>
  );
}

/** Colour roles as swatches, each painted from its custom property. */
export function Swatches(props: { roles: string[] }) {
  return (
    <ul class="ui-swatches">
      <For each={props.roles}>
        {(role) => (
          <li style={{ "--swatch": `var(--${role})` }}>
            <code>{role}</code>
          </li>
        )}
      </For>
    </ul>
  );
}
