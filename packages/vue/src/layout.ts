// Vue parts for the layout classes in the theme's layout.css. They set
// structure and spacing only; native attributes pass through to the element.

import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/form.css";
import { h } from "vue";

import { component, type Attrs, type Child } from "./component.ts";

export type HeaderProps = Omit<Attrs, "title"> & {
  title: Child;
  description?: Child;
  /** Buttons or links; they wrap under the title when the row is short. */
  actions?: Child;
};

const header = (
  cls: string,
  heading: "h1" | "h2",
  { title, description, actions, class: extra, ...rest }: HeaderProps,
  divided?: boolean,
) =>
  h(
    "header",
    { ...rest, class: [cls, extra], "data-divided": divided ? "" : undefined },
    [
      h("div", [
        h(heading, [title]),
        description ? h("p", [description]) : null,
      ]),
      actions ? h("div", [actions]) : null,
    ],
  );

/** The title block that opens a page, with its actions. */
export const PageHeader = component<HeaderProps & { divided?: boolean }>(
  ({ divided, ...props }) => header("ui-page-header", "h1", props, divided),
  ["divided"],
);

/** The same shape one level down, with an h2. */
export const SectionHeader = component<HeaderProps>((props) =>
  header("ui-section-header", "h2", props),
);

export type ToolbarProps = Attrs & {
  /** Controls pushed to the far end of the row. */
  end?: Child;
};

export const Toolbar = component<ToolbarProps>(
  ({ end, class: extra, ...rest }, { slots }) =>
    h("div", { ...rest, class: ["ui-toolbar", extra] }, [
      slots.default?.(),
      end ? h("div", { class: "ui-toolbar-end" }, [end]) : null,
    ]),
);

export type FormProps = Attrs & {
  /** The buttons that end the form, the primary one last. */
  actions?: Child;
};

/** A column of fields with its buttons in a row at the end. */
export const Form = component<FormProps>(
  ({ actions, class: extra, ...rest }, { slots }) =>
    h("form", { ...rest, class: ["ui-form", extra] }, [
      slots.default?.(),
      actions ? h("div", { class: "ui-form-actions" }, [actions]) : null,
    ]),
);

/** A div with a layout class and its default slot. */
const classed = (cls: string) =>
  component<Attrs>(({ class: extra, ...rest }, { slots }) =>
    h("div", { ...rest, class: [cls, extra] }, slots.default?.()),
  );

export type ColumnsProps = Attrs & {
  /** The most columns the row holds; a column drops once each would fall
   * under the --column-min token. */
  count?: 2 | 3 | 4;
};

export const Columns = component<ColumnsProps>(
  ({ count, class: extra, ...rest }, { slots }) =>
    h(
      "div",
      {
        ...rest,
        class: ["ui-columns", extra],
        "data-columns": count === 2 ? undefined : count,
      },
      slots.default?.(),
    ),
);

/** Main content beside its last child, an <aside>; the pair stacks when the
 * main column runs short. */
export const Split = classed("ui-split");

export const Bento = classed("ui-bento");

export type BentoTileProps = Attrs & {
  span?: 2 | 3 | 4 | 6;
  rows?: 1 | 2;
};

export const BentoTile = component<BentoTileProps>(
  ({ span, rows, ...rest }, { slots }) =>
    h(
      "div",
      {
        ...rest,
        "data-span": span === 2 ? undefined : span,
        "data-rows": rows === 2 ? 2 : undefined,
      },
      slots.default?.(),
    ),
);

/** Cards whose title, body and footer rows line up across each grid row. */
export const CardGrid = classed("ui-card-grid");
