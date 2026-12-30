// Files picked, dropped or pasted into one native file input, which submits
// them with its form.

export type FileRules = {
  /** Types and endings, such as "image/*" or ".pdf". */
  accept?: string | string[];
  /** The most bytes one file may have. */
  maxSize?: number;
  /** The most files it holds. */
  maxFiles?: number;
  /** Holds more than one file. New files join the ones it has. */
  multiple?: boolean;
};

/** A file that was left out, and the rule it broke. */
export type RefusedFile = { file: File; reason: "type" | "size" | "count" };

/** The `accept` attribute. */
export const acceptText = (accept: FileRules["accept"]) =>
  Array.isArray(accept) ? accept.join(",") : accept;

function isAccepted(file: File, accept: FileRules["accept"]): boolean {
  const kinds = (acceptText(accept) ?? "").toLowerCase().split(",");
  const wanted = kinds.map((kind) => kind.trim()).filter(Boolean);
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  const fits = (kind: string) => {
    if (kind.startsWith(".")) return name.endsWith(kind);
    if (kind.endsWith("/*")) return type.startsWith(kind.slice(0, -1));
    return kind === "*" || type === kind;
  };
  return wanted.length === 0 || wanted.some(fits);
}

/** What the input holds after `added` arrive, and what it left out. */
export function takeFiles(
  held: File[],
  added: File[],
  { accept, maxSize = Infinity, maxFiles = Infinity, multiple }: FileRules,
): { files: File[]; refused: RefusedFile[] } {
  const room = multiple ? maxFiles - held.length : 1;
  const taken: File[] = [];
  const refused: RefusedFile[] = [];

  for (const file of added) {
    if (!isAccepted(file, accept)) refused.push({ file, reason: "type" });
    else if (file.size > maxSize) refused.push({ file, reason: "size" });
    else if (taken.length >= room) refused.push({ file, reason: "count" });
    else taken.push(file);
  }

  if (taken.length === 0) return { files: held, refused };
  return { files: multiple ? [...held, ...taken] : taken, refused };
}

/** Puts files into a native input, for its form and its own checks. */
export function putFiles(input: HTMLInputElement, files: File[]) {
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
}

const UNITS = ["B", "KB", "MB", "GB"];

export function formatFileSize(bytes: number): string {
  const power = bytes < 1 ? 0 : Math.floor(Math.log10(bytes) / 3);
  const unit = Math.min(power, UNITS.length - 1);
  const size = (bytes / 1000 ** unit).toFixed(1).replace(/\.0$/, "");
  return `${size} ${UNITS[unit]}`;
}

type FileOptions = {
  files: () => File[];
  /** Files arrived, before any of them is checked. */
  onAdd: (added: File[]) => void;
};

/**
 * Hands on the files that arrive at `zone`, then puts what the owner holds
 * back into the input: the browser replaces its files on every pick.
 */
export function watchFiles(
  zone: HTMLElement,
  { files, onAdd }: FileOptions,
): () => void {
  const input = zone.querySelector<HTMLInputElement>('input[type="file"]')!;
  const events = new AbortController();
  const { signal } = events;

  const isFor = (transfer: DataTransfer | null) =>
    !input.disabled && Boolean(transfer?.types.includes("Files"));

  async function change() {
    onAdd([...input.files!]);
    await Promise.resolve();
    putFiles(input, files());
  }

  /** A drop and a paste are a pick made elsewhere. */
  function receive(event: Event, transfer: DataTransfer | null) {
    if (!isFor(transfer)) return;
    event.preventDefault();
    putFiles(input, [...transfer!.files]);
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function dragOver(event: DragEvent) {
    if (!isFor(event.dataTransfer)) return;
    event.preventDefault();
    zone.dataset.dragging = "";
  }

  function dragLeave(event: DragEvent) {
    if (!zone.contains(event.relatedTarget as Node | null))
      delete zone.dataset.dragging;
  }

  function drop(event: DragEvent) {
    delete zone.dataset.dragging;
    receive(event, event.dataTransfer);
  }

  const paste = (event: ClipboardEvent) => receive(event, event.clipboardData);

  input.addEventListener("change", change, { signal });
  zone.addEventListener("dragover", dragOver, { signal });
  zone.addEventListener("dragleave", dragLeave, { signal });
  zone.addEventListener("drop", drop, { signal });
  zone.addEventListener("paste", paste, { signal });
  return () => events.abort();
}

/** Moves the focus off a removed file's button: to the next one, or the input. */
export function focusAfterRemoval(button: HTMLElement) {
  const field = button.closest('[data-slot="file-input"]')!;
  const buttons = () => [
    ...field.querySelectorAll<HTMLElement>(
      '[data-slot="file-input-item-remove"]',
    ),
  ];
  const place = buttons().indexOf(button);

  requestAnimationFrame(() => {
    const left = buttons();
    const next = left[place] ?? left.at(-1) ?? field.querySelector("input");
    next?.focus();
  });
}
