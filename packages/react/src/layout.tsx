// React parts for the layout classes in the theme's layout.css. They set
// structure and spacing only; native attributes pass through to the element.

import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/form.css";
import type { ComponentProps, ReactNode } from "react";

import { cx } from "./cx.ts";

export type HeaderProps = Omit<ComponentProps<"header">, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links; they wrap under the title when the row is short. */
  actions?: ReactNode;
};

/** The title block that opens a page, with its actions. */
export function PageHeader({
  className,
  title,
  description,
  actions,
  divided,
  ...rest
}: HeaderProps & { divided?: boolean }) {
  return (
    <header
      {...rest}
      className={cx("ui-page-header", className)}
      data-divided={divided ? "" : undefined}
    >
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div>{actions}</div> : null}
    </header>
  );
}

/** The same shape one level down, with an h2. */
export function SectionHeader({
  className,
  title,
  description,
  actions,
  ...rest
}: HeaderProps) {
  return (
    <header {...rest} className={cx("ui-section-header", className)}>
      <div>
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div>{actions}</div> : null}
    </header>
  );
}

export type ToolbarProps = ComponentProps<"div"> & {
  /** Controls pushed to the far end of the row. */
  end?: ReactNode;
};

export function Toolbar({ className, end, children, ...rest }: ToolbarProps) {
  return (
    <div {...rest} className={cx("ui-toolbar", className)}>
      {children}
      {end ? <div className="ui-toolbar-end">{end}</div> : null}
    </div>
  );
}

export type FormProps = ComponentProps<"form"> & {
  /** The buttons that end the form, the primary one last. */
  actions?: ReactNode;
};

/** A column of fields with its buttons in a row at the end. */
export function Form({ className, actions, children, ...rest }: FormProps) {
  return (
    <form {...rest} className={cx("ui-form", className)}>
      {children}
      {actions ? <div className="ui-form-actions">{actions}</div> : null}
    </form>
  );
}

export type ColumnsProps = ComponentProps<"div"> & {
  /** The most columns the row holds; a column drops once each would fall
   * under the --column-min token. */
  count?: 2 | 3 | 4;
};

export function Columns({ className, count, ...rest }: ColumnsProps) {
  return (
    <div
      {...rest}
      className={cx("ui-columns", className)}
      data-columns={count === 2 ? undefined : count}
    />
  );
}

/** Main content beside its last child, an <aside>; the pair stacks when the
 * main column runs short. */
export function Split({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-split", className)} />;
}

export function Bento({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-bento", className)} />;
}

export type BentoTileProps = ComponentProps<"div"> & {
  span?: 2 | 3 | 4 | 6;
  rows?: 1 | 2;
};

export function BentoTile({ span, rows, ...rest }: BentoTileProps) {
  return (
    <div
      {...rest}
      data-span={span === 2 ? undefined : span}
      data-rows={rows === 2 ? 2 : undefined}
    />
  );
}

/** Cards whose title, body and footer rows line up across each grid row. */
export function CardGrid({ className, ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={cx("ui-card-grid", className)} />;
}
