// Solid parts for the layout classes in the theme's layout.css. They set
// structure and spacing only; native attributes pass through to the element.

import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/form.css";
import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";

type Attrs<E> = JSX.HTMLAttributes<E>;

export type HeaderProps = Omit<Attrs<HTMLElement>, "title"> & {
  title: JSX.Element;
  description?: JSX.Element;
  /** Buttons or links; they wrap under the title when the row is short. */
  actions?: JSX.Element;
};

/** The title block that opens a page, with its actions. */
export function PageHeader(props: HeaderProps & { divided?: boolean }) {
  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "actions",
    "divided",
  );
  return (
    <header
      {...rest}
      class={["ui-page-header", props.class]}
      data-divided={props.divided ? "" : undefined}
    >
      <div>
        <h1>{props.title}</h1>
        <Show when={props.description}>
          {(description) => <p>{description()}</p>}
        </Show>
      </div>
      <Show when={props.actions}>{(actions) => <div>{actions()}</div>}</Show>
    </header>
  );
}

/** The same shape one level down, with an h2. */
export function SectionHeader(props: HeaderProps) {
  const rest = omit(props, "class", "title", "description", "actions");
  return (
    <header {...rest} class={["ui-section-header", props.class]}>
      <div>
        <h2>{props.title}</h2>
        <Show when={props.description}>
          {(description) => <p>{description()}</p>}
        </Show>
      </div>
      <Show when={props.actions}>{(actions) => <div>{actions()}</div>}</Show>
    </header>
  );
}

export type ToolbarProps = Attrs<HTMLDivElement> & {
  /** Controls pushed to the far end of the row. */
  end?: JSX.Element;
};

export function Toolbar(props: ToolbarProps) {
  const rest = omit(props, "class", "end", "children");
  return (
    <div {...rest} class={["ui-toolbar", props.class]}>
      {props.children}
      <Show when={props.end}>
        {(end) => <div class="ui-toolbar-end">{end()}</div>}
      </Show>
    </div>
  );
}

export type FormProps = JSX.FormHTMLAttributes<HTMLFormElement> & {
  /** The buttons that end the form, the primary one last. */
  actions?: JSX.Element;
};

/** A column of fields with its buttons in a row at the end. */
export function Form(props: FormProps) {
  const rest = omit(props, "class", "actions", "children");
  return (
    <form {...rest} class={["ui-form", props.class]}>
      {props.children}
      <Show when={props.actions}>
        {(actions) => <div class="ui-form-actions">{actions()}</div>}
      </Show>
    </form>
  );
}

export type ColumnsProps = Attrs<HTMLDivElement> & {
  /** The most columns the row holds; a column drops once each would fall
   * under the --column-min token. */
  count?: 2 | 3 | 4;
};

export function Columns(props: ColumnsProps) {
  const rest = omit(props, "class", "count");
  return (
    <div
      {...rest}
      class={["ui-columns", props.class]}
      data-columns={props.count === 2 ? undefined : props.count}
    />
  );
}

/** Main content beside its last child, an <aside>; the pair stacks when the
 * main column runs short. */
export function Split(props: Attrs<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ui-split", props.class]} />;
}

export function Bento(props: Attrs<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ui-bento", props.class]} />;
}

export type BentoTileProps = Attrs<HTMLDivElement> & {
  span?: 2 | 3 | 4 | 6;
  rows?: 1 | 2;
};

export function BentoTile(props: BentoTileProps) {
  const rest = omit(props, "span", "rows");
  return (
    <div
      {...rest}
      data-span={props.span === 2 ? undefined : props.span}
      data-rows={props.rows === 2 ? 2 : undefined}
    />
  );
}

/** Cards whose title, body and footer rows line up across each grid row. */
export function CardGrid(props: Attrs<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div {...rest} class={["ui-card-grid", props.class]} />;
}
