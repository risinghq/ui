// A documentation site: a header with search and the reader's look, a sidebar
// of page groups, a page with its pager and contents, and the blocks between
// its prose: link cards, code, examples, demos and swatches. DocsHeader is the
// one part that needs the browser: hydrate it, and render the rest static
// inside an AppShell.

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/docs.css";
import { contents } from "@risinghq/ui/contents";
import { fitExamples } from "@risinghq/ui/theme/docs";
import { startShell } from "@risinghq/ui/theme/shell";
import type { CommandData } from "@ui-sdk/react/command";
import {
  Fragment,
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Button } from "./button.tsx";
import { SegmentedControl, type Choice } from "./choice.tsx";
import { Contents } from "./contents.tsx";
import { ContextSelect, SchemeToggle, ThemeSelect } from "./prefs.tsx";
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

export function DocsHeader({
  name,
  search,
  suggestions,
  contexts,
  repository,
}: DocsHeaderProps) {
  useEffect(() => {
    startShell();
    fitExamples();
    const toc = document.querySelector<HTMLElement>(".doc-toc");
    return toc ? contents(toc) : undefined;
  }, []);
  return (
    <AppHeader>
      <Logo href="/">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1" y="1" width="14" height="14" rx="3" />
        </svg>
        {name}
      </Logo>
      <div className="app-actions">
        <Search
          items={search}
          emptyItems={suggestions}
          placeholder="Search the docs"
        />
        {contexts ? <ContextSelect /> : null}
        <ThemeSelect />
        <SchemeToggle />
        {repository ? (
          <a
            className="docs-repository"
            data-slot="button"
            data-size="sm"
            href={repository}
          >
            GitHub
          </a>
        ) : null}
      </div>
    </AppHeader>
  );
}

export function DocsSidebar({
  groups,
  current,
}: {
  groups: DocsGroup[];
  current: string;
}) {
  return (
    <Sidebar aria-label="Contents">
      {groups.map((group) => (
        <SidebarSection key={group.title} title={group.title}>
          {group.pages.map((page) => (
            <SidebarLink
              key={page.href}
              href={page.href}
              current={page.href === current}
            >
              {page.title}
            </SidebarLink>
          ))}
        </SidebarSection>
      ))}
    </Sidebar>
  );
}

export type DocsPageProps = {
  group: string;
  title: string;
  lead?: string;
  /** A line in small print under the lead, such as the page's byte cost. */
  note?: string;
  prev?: DocsLink;
  next?: DocsLink;
  /** The page's h2 and h3; the contents column shows from two. */
  headings?: DocsHeading[];
  children?: ReactNode;
};

const NO_HEADINGS: DocsHeading[] = [];

export function DocsPage({
  group,
  title,
  lead,
  note,
  prev,
  next,
  headings = NO_HEADINGS,
  children,
}: DocsPageProps) {
  return (
    <div className="doc-page">
      <article className="doc">
        <p className="doc-group">{group}</p>
        <h1>{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {note ? <p className="doc-note">{note}</p> : null}
        {children}
        <Pager prev={prev} next={next} />
      </article>
      {headings.length >= 2 ? <Toc headings={headings} /> : null}
    </div>
  );
}

function Pager({ prev, next }: { prev?: DocsLink; next?: DocsLink }) {
  return (
    <nav className="doc-pager" aria-label="Previous and next page">
      {prev ? (
        <a href={prev.href} rel="prev">
          <small>Previous</small>
          {prev.title}
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a href={next.href} rel="next">
          <small>Next</small>
          {next.title}
        </a>
      ) : null}
    </nav>
  );
}

// DocsHeader marks the current heading, since the page renders static.
function Toc({ headings }: { headings: DocsHeading[] }) {
  return (
    <Contents
      className="doc-toc"
      items={headings.map((h) => ({
        href: `#${h.slug}`,
        label: h.text,
        level: h.depth === 3 ? 3 : 2,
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
export function LinkCards({ items }: { items: LinkCard[] }) {
  return (
    <ul className="link-cards">
      {items.map((card) => (
        <li key={card.href}>
          <a href={card.href}>
            <strong>{card.title}</strong>
            {card.text}
            {card.tag ? <small>{card.tag}</small> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A code block. It scrolls sideways, so it takes focus for the keyboard. */
export function CodeBlock(props: ComponentProps<"pre">) {
  return <pre tabIndex={0} {...props} />;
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
export function Example({ code, file, html, src, title }: ExampleProps) {
  return (
    <div className="example">
      {html ? (
        <div
          className="example-preview"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <>
          <div className="example-bar">
            <span>{src}</span>
            <a href={src}>Open full page</a>
          </div>
          <div className="example-viewport">
            {/* The frame shows a page of the same site, whose module scripts
                and stored shell state need its own origin; a sandbox with
                scripts and same-origin adds no protection. */}
            {/* oxlint-disable-next-line react/iframe-missing-sandbox */}
            <iframe
              className="example-frame"
              src={src}
              title={title}
              loading="lazy"
            />
          </div>
        </>
      )}
      <details
        className="example-code"
        open={code.split("\n").length <= OPEN_LINES}
      >
        <summary>
          <span>{file ?? "Code"}</span>
        </summary>
        <CodeBlock>
          <code>{code}</code>
        </CodeBlock>
      </details>
    </div>
  );
}

/** Live components under a label bar that names them. */
export function Demo({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="demo">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

/** Copies `text()` to the clipboard and says so for a moment. */
export function CopyButton({ text }: { text: () => string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Button variant="ghost" size="sm" onClick={copy}>
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

export type PlaygroundProps = {
  /** The live effect. */
  stage: ReactNode;
  /** Fields bound to the effect's options. */
  controls: ReactNode;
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
export function Playground({
  stage,
  controls,
  label,
  onReset,
  code,
  languages,
  language,
  onLanguageChange,
}: PlaygroundProps) {
  return (
    <div className="playground">
      <div className="playground-stage">{stage}</div>
      <form
        className="playground-controls"
        aria-label={label}
        onSubmit={(e) => e.preventDefault()}
      >
        {controls}
        <Button size="sm" onClick={() => onReset()}>
          Reset
        </Button>
      </form>
      <div className="playground-code">
        <div className="playground-bar">
          <SegmentedControl
            aria-label="Language"
            options={languages}
            value={language}
            onValueChange={(v) => v && onLanguageChange(v)}
          />
          <CopyButton text={() => code} />
        </div>
        <CodeBlock>
          <code>{code}</code>
        </CodeBlock>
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
const BRAND_EASES = ["ease-out", "ease-in", "ease-in-out"];
const BRAND_SPACE = [1, 2, 3, 4, 6, 8, 12, 16, 24];

const swatch = (value: string) => ({ "--swatch": value }) as CSSProperties;

/** A section of the brand sheet: a label beside its specimens. */
function BrandRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="brand-row">
      <h3>{title}</h3>
      <div>{children}</div>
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
    <div className="brand-sheet">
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
        <div className="brand-controls" inert>
          <div className="cluster">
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
          <div className="cluster">
            <button data-slot="button" data-size="sm">
              Small
            </button>
            <button data-slot="button">Default</button>
            <button data-slot="button" data-size="lg">
              Large
            </button>
          </div>
          <div className="cluster">
            <input data-slot="input" placeholder="Search invoices" />
            <span data-slot="checkbox" data-checked="">
              <span data-slot="checkbox-indicator" data-checked="" />
            </span>
            <span data-slot="switch" data-checked="">
              <span data-slot="switch-thumb" data-checked="" />
            </span>
          </div>
          <div data-slot="tabs-list">
            <button data-slot="tabs-tab" data-selected="">
              Overview
            </button>
            <button data-slot="tabs-tab">Activity</button>
            <button data-slot="tabs-tab">Settings</button>
          </div>
          <ul className="brand-nav">
            <li aria-current="page">Invoices</li>
            <li>Customers</li>
          </ul>
          <div className="cluster">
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
  return BRAND_SCALES.map(([name, steps]) => (
    <ol key={name} className="brand-scale" aria-label={`${name} scale`}>
      {Array.from({ length: steps }, (_, i) => i + 1).map((step) => (
        <li key={step} style={swatch(`var(--${name}-${step})`)}>
          <code>{step}</code>
        </li>
      ))}
    </ol>
  ));
}

/** A sample line in each type role. */
export function TypeRoles() {
  return (
    <dl className="brand-type">
      {BRAND_TYPE.map(([role, sample]) => (
        <Fragment key={role}>
          <dt>{role}</dt>
          <dd data-role={role}>{sample}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

/** A tile in each component radius. */
export function Radii() {
  return (
    <ul className="brand-tiles">
      {BRAND_RADII.map((radius) => (
        <li
          key={radius}
          style={{ "--tile-radius": `var(--${radius})` } as CSSProperties}
        >
          <code>{radius}</code>
        </li>
      ))}
    </ul>
  );
}

/** A tile in each surface material. */
export function SurfaceTiles() {
  return (
    <ul className="brand-tiles">
      {BRAND_SURFACES.map((surface) => (
        <li key={surface} data-surface={surface}>
          <code>{surface}</code>
        </li>
      ))}
    </ul>
  );
}

/** A dot per easing curve that crosses its track on hover or focus. */
export function Eases() {
  return (
    <ul className="brand-motion" tabIndex={0} aria-label="Easing curves">
      {BRAND_EASES.map((ease) => (
        <li
          key={ease}
          style={{ "--track-ease": `var(--${ease})` } as CSSProperties}
        >
          <code>{ease}</code>
        </li>
      ))}
    </ul>
  );
}

/** A bar per spacing step. */
export function SpaceSteps() {
  return (
    <ul className="brand-space">
      {BRAND_SPACE.map((step) => (
        <li
          key={step}
          style={{ "--step": `var(--space-${step})` } as CSSProperties}
        >
          <code>{step}</code>
        </li>
      ))}
    </ul>
  );
}

/** Colour roles as swatches, each painted from its custom property. */
export function Swatches({ roles }: { roles: string[] }) {
  return (
    <ul className="swatches">
      {roles.map((role) => (
        <li
          key={role}
          style={{ "--swatch": `var(--${role})` } as CSSProperties}
        >
          <code>{role}</code>
        </li>
      ))}
    </ul>
  );
}
