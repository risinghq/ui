// Overlays on the browser's own dialog and popover, painted by the theme's
// sheets: a dialog and a drawer that frame a title, a body and
// actions; a popover, a tooltip and a hover card anchored to their trigger;
// and the toasts.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/drawer.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/toast.css";
import "@risinghq/ui/theme/tooltip.css";
import "@risinghq/ui/theme/overlay.css";
import type { ModalOptions } from "@risinghq/ui/modal";
import {
  pressPopup,
  restPopup,
  type PressPopup,
  type RestOptions,
} from "@risinghq/ui/popup";
import {
  toast,
  toastRegion,
  type RegionOptions,
  type ToastOptions,
} from "@risinghq/ui/toast";
import {
  h,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  useId,
  watch,
  type AnchorHTMLAttributes,
} from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";
import {
  OPEN_BOOLEANS,
  openState,
  useOpen,
  withoutOpen,
  type OpenProps,
} from "./state.ts";
import { useWindow } from "./window.ts";
import { useWords } from "./words.ts";

export { toast, type ToastOptions };

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Side = "top" | "right" | "bottom" | "left";

type Framed = {
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: Child;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: Child;
  description?: Child;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: Child;
};

const variantOf = (v?: Variant) => (v === "secondary" ? undefined : v);

const footer = (actions: Child) =>
  actions ? h("footer", { "data-slot": "overlay-actions" }, [actions]) : null;

/* @__NO_SIDE_EFFECTS__ */
const closer = (slot: string) =>
  component<Attrs>((props, { slots }) =>
    h("button", { type: "button", ...props, "data-slot": slot }, [
      slots.default?.(),
    ]),
  );

/** Closes the dialog around it, unless its click handler prevents that. */
export const DialogClose = closer("dialog-close");

/** Closes the drawer around it, unless its click handler prevents that. */
export const DrawerClose = closer("drawer-close");

export type DialogProps = OpenProps &
  Framed &
  Attrs & {
    /** False leaves the page around it lit and in use. */
    modal?: boolean;
    /** False keeps it open on a press outside, for one that holds text. */
    closeOnOutsidePress?: boolean;
  };

export type DrawerProps = DialogProps & {
  /** The edge it slides in from, "bottom" by default. */
  side?: Side;
};

type Kind = {
  name: string;
  slot: "dialog" | "drawer";
  /** What this kind adds to the behaviour and to the element. */
  modal?: (props: DrawerProps) => Partial<ModalOptions>;
  attributes?: (props: DrawerProps) => object;
  corner?: () => Child;
};

/* @__NO_SIDE_EFFECTS__ */
const framed = <P extends DialogProps>(kind: Kind) =>
  stateful<P>(
    kind.name,
    (props, { slots }) => {
      const id = useId();
      const { value: open, change } = useOpen(props);
      const renderWindow = useWindow(open, () => {
        const { modal, closeOnOutsidePress } = props();
        return {
          modal,
          closeOnOutsidePress,
          ...kind.modal?.(props()),
          onDismiss: () => change(false),
        };
      });

      const renderTrigger = ({ trigger, variant }: Framed) =>
        h(
          "button",
          {
            type: "button",
            "data-slot": `${kind.slot}-trigger`,
            "data-variant": variantOf(variant),
            "aria-haspopup": "dialog",
            ...openState(open.value),
            onClick: () => change(true),
          },
          [trigger],
        );

      const renderContent = ({ title, description, actions }: Framed) => [
        h("h2", { id: `${id}-title`, "data-slot": `${kind.slot}-title` }, [
          title,
        ]),
        description
          ? h(
              "p",
              {
                id: `${id}-description`,
                "data-slot": `${kind.slot}-description`,
              },
              [description],
            )
          : null,
        slots.default?.(),
        footer(actions),
        kind.corner?.(),
      ];

      return () => {
        const {
          trigger,
          variant,
          title,
          description,
          actions,
          modal: _modal,
          closeOnOutsidePress: _press,
          ...rest
        } = withoutOpen(props() as DrawerProps);
        const parts = { trigger, variant, title, description, actions };
        const attributes = {
          ...rest,
          ...kind.attributes?.(rest as DrawerProps),
          "data-slot": `${kind.slot}-content`,
          "aria-labelledby": `${id}-title`,
          "aria-describedby": description ? `${id}-description` : undefined,
        };

        return [
          trigger ? renderTrigger(parts) : null,
          renderWindow(attributes, () => renderContent(parts)),
        ];
      };
    },
    [...OPEN_BOOLEANS, "modal", "closeOnOutsidePress"],
  );

/** A modal window with a title, a body, actions and a close button. */
export const Dialog = framed<DialogProps>({
  name: "Dialog",
  slot: "dialog",
  corner: () => h(DialogClose, { "aria-label": useWords().close }),
});

const WAY_OUT = {
  top: "up",
  right: "right",
  bottom: "down",
  left: "left",
} as const;

/**
 * A sheet that slides in from an edge, with a title, a body and actions. A
 * finger can throw it back over that edge. `:modal="false"` leaves the page
 * behind it lit and in use.
 */
export const Drawer = framed<DrawerProps>({
  name: "Drawer",
  slot: "drawer",
  modal: ({ side = "bottom" }) => ({ swipeTo: WAY_OUT[side] }),
  attributes: ({ side = "bottom" }) => ({ side: undefined, "data-side": side }),
});

/** Ties a panel to its trigger, which places it. */
function useAnchor() {
  const id = useId();
  const name = `--${id}`;
  return {
    id,
    trigger: { anchorName: name },
    panel: { positionAnchor: name },
  };
}

export type PopoverProps = OpenProps &
  Omit<Framed, "title" | "trigger"> &
  Attrs & {
    /** The trigger button's label. */
    trigger: Child;
    title?: Child;
    side?: Side;
  };

/** A panel anchored to its trigger; focus leaving it closes it. */
export const Popover = stateful<PopoverProps>(
  "Popover",
  (props, { slots }) => {
    const anchor = useAnchor();
    const { value: open, change } = useOpen(props);
    const button = shallowRef<HTMLElement>();
    const panel = shallowRef<HTMLElement>();
    let popup: PressPopup | undefined;

    // The browser has opened or closed it already, so a caller who refuses is
    // followed after.
    function report(isOpen: boolean) {
      change(isOpen);
      popup?.sync(open.value);
    }

    onMounted(() => {
      popup = pressPopup(button.value!, panel.value!, report);
      popup.sync(open.value);
    });
    onBeforeUnmount(() => popup?.stop());
    watch(open, (isOpen) => popup?.sync(isOpen), { flush: "post" });

    return () => {
      const {
        trigger,
        variant,
        title,
        description,
        actions,
        side = "bottom",
        style,
        ...rest
      } = withoutOpen(props());

      const renderedTrigger = h(
        "button",
        {
          ref: button,
          type: "button",
          popovertarget: anchor.id,
          style: anchor.trigger,
          "data-slot": "popover-trigger",
          "data-variant": variantOf(variant),
          "aria-haspopup": "dialog",
          ...openState(open.value),
        },
        [trigger],
      );

      const titleId = `${anchor.id}-title`;
      const renderedPanel = h(
        "div",
        {
          ...rest,
          ref: panel,
          id: anchor.id,
          style: [style, anchor.panel],
          popover: "auto",
          role: "dialog",
          tabindex: -1,
          "data-slot": "popover-content",
          "data-anchored": "",
          "data-side": side,
          "aria-labelledby": title ? titleId : undefined,
        },
        [
          title
            ? h("h2", { id: titleId, "data-slot": "popover-title" }, [title])
            : null,
          description
            ? h("p", { "data-slot": "popover-description" }, [description])
            : null,
          slots.default?.(),
          footer(actions),
        ],
      );

      return [renderedTrigger, renderedPanel];
    };
  },
  OPEN_BOOLEANS,
);

/** Refs for a trigger and for the panel that shows while the pointer rests on
 * it. */
function useRest(read: () => RestOptions) {
  const trigger = shallowRef<HTMLElement>();
  const panel = shallowRef<HTMLElement>();
  let stop: (() => void) | undefined;
  const start = (el?: HTMLElement) => {
    if (el) stop = restPopup(trigger.value!, el, read);
  };
  watch(panel, start, { flush: "post" });
  onBeforeUnmount(() => stop?.());
  return { trigger, panel };
}

type RestProps = {
  /** Ms the pointer rests on the trigger first. */
  delay?: number;
  /** Ms it may be off both before the panel goes. */
  closeDelay?: number;
  side?: Side;
};

export type TooltipProps = RestProps &
  Attrs & {
    /** The text shown on hover and focus. The default slot is the trigger
     * button's label. */
    content: Child;
    variant?: Variant;
  };

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export const Tooltip = stateful<TooltipProps>("Tooltip", (props, { slots }) => {
  const anchor = useAnchor();
  const rest = useRest(() => {
    const { delay = 200, closeDelay = 0 } = props();
    return { delay, closeDelay };
  });

  return () => {
    const {
      content,
      variant,
      side = "top",
      delay: _delay,
      closeDelay: _close,
      style,
      ...attributes
    } = props();

    const renderedTrigger = h(
      "button",
      {
        type: "button",
        ...attributes,
        ref: rest.trigger,
        style: [style, anchor.trigger],
        "data-slot": "tooltip-trigger",
        "data-variant": variantOf(variant),
        "aria-describedby": anchor.id,
      },
      slots.default?.(),
    );
    // A span, since the trigger may stand in a paragraph.
    const renderedPanel = h(
      "span",
      {
        ref: rest.panel,
        id: anchor.id,
        style: anchor.panel,
        popover: "manual",
        role: "tooltip",
        "data-slot": "tooltip-content",
        "data-anchored": "",
        "data-side": side,
      },
      [content],
    );

    return [renderedTrigger, renderedPanel];
  };
});

export type HoverCardProps = RestProps &
  AnchorHTMLAttributes & {
    /** The link's text. The default slot is the preview. */
    trigger: Child;
    href: string;
  };

/** A link whose target is previewed while the pointer rests on it. */
export const HoverCard = stateful<HoverCardProps>(
  "HoverCard",
  (props, { slots }) => {
    const anchor = useAnchor();
    const rest = useRest(() => {
      const { delay = 600, closeDelay = 300 } = props();
      return { delay, closeDelay };
    });
    // Server HTML with a preview in a paragraph would be split by the browser.
    const isOnPage = shallowRef(false);
    onMounted(() => {
      isOnPage.value = true;
    });

    return () => {
      const {
        trigger,
        side = "bottom",
        delay: _delay,
        closeDelay: _close,
        style,
        ...attributes
      } = props();

      const renderedLink = h(
        "a",
        {
          ...attributes,
          ref: rest.trigger,
          style: [style, anchor.trigger],
          "data-slot": "hover-card-trigger",
        },
        [trigger],
      );
      const renderPanel = () =>
        h(
          "div",
          {
            ref: rest.panel,
            id: anchor.id,
            style: anchor.panel,
            popover: "manual",
            "data-slot": "hover-card-content",
            "data-anchored": "",
            "data-side": side,
          },
          slots.default?.(),
        );

      return [renderedLink, isOnPage.value ? renderPanel() : null];
    };
  },
);

/** Shows the toasts `toast()` adds. Place it once per page. */
export const Toaster = stateful<RegionOptions>("Toaster", (props) => {
  const words = useWords();
  let stop: (() => void) | undefined;
  onMounted(() => {
    stop = toastRegion({ words, ...props() });
  });
  onBeforeUnmount(() => stop?.());

  return () => null;
});
