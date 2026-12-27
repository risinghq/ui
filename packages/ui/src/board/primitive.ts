import {
  createChange,
  createRovingFocus,
  createTransfer,
  definePrimitive,
  spatialMove,
  type TransferDraft,
} from "@ui-sdk/core";

import { type BoardLabels, LABELS } from "./labels.ts";

/** The ids of the cards in each column, in order. */
export type BoardValue = Record<string, string[]>;

export type BoardColumn = {
  value: string;
  label: string;
  /** The most cards the column takes. A card cannot enter a full one. */
  limit?: number;
};

export type BoardCard = {
  value: string;
  /** Names the card for a screen reader, and draws it by default. */
  label: string;
  /** Keeps the card where it is. */
  disabled?: boolean;
};

/** Which card moved, and from where to where. */
export type BoardChange = {
  reason: string;
  event?: Event;
  key: string;
  from: string;
  to: string;
  index: number;
};

export type BoardOptions<Card extends BoardCard = any> = {
  columns: BoardColumn[];
  cards: Card[];
  value?: BoardValue;
  defaultValue?: BoardValue;
  onValueChange?: (value: BoardValue, change: BoardChange) => void;
  /** Runs when a card is clicked, or on Enter. */
  onCardOpen?: (card: Card) => void;
  /** Keeps every card where it is. */
  readonly?: boolean;
  labels?: Partial<BoardLabels>;
};

type PartOptions = BoardOptions & {
  /** Whether a card can be opened. Vue always gives `onCardOpen`, so each
   * adapter says it. */
  opens?: boolean;
};

// A held card gets its focus back after it is drawn in its new place.
function showFocused(board: HTMLElement | null) {
  requestAnimationFrame(() => {
    const active = board?.ownerDocument.activeElement;
    if (active && board.contains(active))
      active.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
}

type BoardState = {
  value: BoardValue;
  focused: string | null;
  moving: TransferDraft | null;
};

export type BoardView<Card extends BoardCard = BoardCard> = {
  column: BoardColumn;
  cards: Card[];
};

const CONTROLS = "a,button,input,select,textarea,[contenteditable]";

const withColumns = (
  value: BoardValue,
  columns: BoardColumn[],
): BoardValue => ({
  ...Object.fromEntries(columns.map((column) => [column.value, []])),
  ...value,
});

export const board = /* @__PURE__ */ definePrimitive({
  name: "board",
  options: {
    columns: "value",
    cards: "value",
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    onCardOpen: "callback",
    opens: "boolean",
    readonly: "boolean",
    labels: "value",
  },
  state: (options: PartOptions): BoardState => ({
    value: withColumns(
      options.value ?? options.defaultValue ?? {},
      options.columns,
    ),
    focused: null,
    moving: null,
  }),
  sync: (options) =>
    options.value === undefined
      ? {}
      : { value: withColumns(options.value, options.columns) },
  controlled: ["value"],
  api: (context) => {
    const { store, options } = context;
    const change = createChange(context);
    const labels = (): BoardLabels => ({ ...LABELS, ...options().labels });
    const column = (value: string) =>
      options().columns.find((entry) => entry.value === value);
    const card = (value: string): BoardCard | undefined =>
      options().cards.find((entry: BoardCard) => entry.value === value);
    const fixed = (key: string) =>
      Boolean(options().readonly || card(key)?.disabled);

    const transfer = createTransfer<BoardState>(context, {
      key: "value",
      draft: "moving",
      set: (value, details) => change("value", value, details),
      order: () => options().columns.map((entry) => entry.value),
      accepts: (key, list) => {
        const limit = column(list)?.limit;
        const cards = store.get().value[list] ?? [];
        return (
          limit === undefined || cards.includes(key) || cards.length < limit
        );
      },
      disabled: fixed,
      label: (key) => card(key)?.label,
      listLabel: (list) => column(list)?.label,
      message: (message) => labels().message(message),
    });

    return {
      transfer,
      fixed,
      labels,
      roving: createRovingFocus<BoardState, { value: string }>(context, {
        slot: "card",
        key: "focused",
        move: spatialMove(),
      }),
      readonly: () => Boolean(options().readonly),
      moving: () => store.get().moving !== null,
      opens: () => Boolean(options().opens),
      open(key: string) {
        const entry = card(key);
        if (entry) options().onCardOpen?.(entry);
      },
      view(state: BoardState): BoardView[] {
        const lists = transfer.lists(state);
        return options().columns.map((entry) => ({
          column: entry,
          cards: (lists[entry.value] ?? []).flatMap((key) => card(key) ?? []),
        }));
      },
    };
  },
  slots: (slot) => ({
    root: slot<
      object,
      { view: BoardView[]; labels: BoardLabels; opens: boolean }
    >({
      state: (state, { api }) => ({
        view: api.view(state),
        labels: api.labels(),
        opens: api.opens(),
      }),
      attrs: (state, { api }) => ({
        role: "group",
        "data-moving": state.moving ? "" : undefined,
        "data-readonly": api.readonly() ? "" : undefined,
      }),
    }),
    column: slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({ role: "listbox" }),
      bind: (el, { api, key }) => api.transfer.bindList(el, key),
    }),
    card: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => {
        const { api, key, id } = part;
        const fixed = api.fixed(key);
        return {
          role: "option",
          "aria-selected": String(api.transfer.moving(state, key)),
          "aria-describedby": `${id}-instructions`,
          tabindex: api.roving.tabIndex(state, part),
          "data-fixed": fixed ? "" : undefined,
          "data-opens": api.opens() ? "" : undefined,
          "data-dragging": api.transfer.dragging(state, key) ? "" : undefined,
        };
      },
      on: {
        keydown: (event, { el, api, key }) => {
          if (!el || event.target !== el) return;
          if (event.key === "Enter" && api.opens() && !api.moving()) {
            event.preventDefault();
            api.open(key);
            return;
          }
          if (!api.transfer.keydown(event, key)) {
            api.roving.keydown(event, el);
            return;
          }
          showFocused(el.closest<HTMLElement>('[data-slot="board"]'));
        },
        // A finger drags by the grip, so a swipe on a card scrolls the page.
        pointerdown: (event, { api, key }) => {
          const target = event.target as Element;
          const grip = target.closest('[data-slot="board-grip"]');
          if (
            !grip &&
            (event.pointerType === "touch" || target.closest(CONTROLS))
          )
            return;
          api.transfer.pointerdown(event, key);
        },
        click: (event, { api, key }) => {
          if (!(event.target as Element).closest(CONTROLS)) api.open(key);
        },
      },
      bind: (el, part) => {
        const cleanups = [
          part.api.roving.bind(el, part),
          part.api.transfer.bindItem(el, part.key),
        ];
        return () => {
          for (const cleanup of cleanups) cleanup();
        };
      },
    }),
    grip: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    instructions: slot({
      attrs: (_state, { id }) => ({ id: `${id}-instructions`, hidden: "" }),
    }),
  }),
});
