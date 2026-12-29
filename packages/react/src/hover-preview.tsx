// A group of buttons or links with one card that glides to the item under the
// pointer and shows its picture. Painted by the theme's hover-preview.css and
// run by @risinghq/ui/hover-preview.

import { hoverPreview } from "@risinghq/ui/hover-preview";

import "@risinghq/ui/theme/hover-preview.css";
import { useEffect, useRef, type ReactNode } from "react";

export type HoverPreviewItem = {
  value: string;
  label: string;
  /** Draws what the card shows: an <img>, which fills it, or anything else. */
  preview: () => ReactNode;
  /** Makes the item a link. */
  href?: string;
};

export type HoverPreviewProps = {
  /** Names the group, such as "Styles". */
  label: string;
  items: HoverPreviewItem[];
  /** Runs with the value of the item that was pressed. */
  onSelect?: (value: string) => void;
  className?: string;
};

export function HoverPreview({
  label,
  items,
  onSelect,
  className,
}: HoverPreviewProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => hoverPreview(root.current!), []);

  return (
    <div
      data-slot="hover-preview"
      role="group"
      aria-label={label}
      className={className}
      ref={root}
    >
      {items.map((item) =>
        item.href ? (
          <a
            key={item.value}
            data-slot="hover-preview-item"
            href={item.href}
            onClick={() => onSelect?.(item.value)}
          >
            {item.label}
          </a>
        ) : (
          <button
            key={item.value}
            type="button"
            data-slot="hover-preview-item"
            onClick={() => onSelect?.(item.value)}
          >
            {item.label}
          </button>
        ),
      )}
      <span data-slot="hover-preview-card" aria-hidden="true">
        <span data-slot="hover-preview-face">
          {items.map((item) => (
            <span key={item.value} data-slot="hover-preview-picture">
              {item.preview()}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}
