// Stroke icons the styled components draw, sized by their slot's CSS and
// coloured by currentColor.

import type { JSX } from "@solidjs/web";

function Icon(props: { children: JSX.Element }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.children}
    </svg>
  );
}

export const Chevron = () => (
  <Icon>
    <path d="m4 6 4 4 4-4" />
  </Icon>
);

export const Grip = () => (
  <Icon>
    <path d="M6 4v.01M6 8v.01M6 12v.01M10 4v.01M10 8v.01M10 12v.01" />
  </Icon>
);

export const Pipette = () => (
  <Icon>
    <path d="m8.5 5.5 2 2-6 6h-2v-2zM7.5 4.5l4 4M9.5 6.5l2.3-2.3a1.1 1.1 0 0 0-2-2L7.5 4.5" />
  </Icon>
);

export const Check = () => (
  <Icon>
    <path d="m3.5 8.5 3 3 6-7" />
  </Icon>
);

export const Plus = () => (
  <Icon>
    <path d="M8 3.5v9M3.5 8h9" />
  </Icon>
);

export const Minus = () => (
  <Icon>
    <path d="M3.5 8h9" />
  </Icon>
);

export const Close = () => (
  <Icon>
    <path d="m4.5 4.5 7 7m0-7-7 7" />
  </Icon>
);

export const Magnifier = () => (
  <Icon>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </Icon>
);

export const Eye = () => (
  <Icon>
    <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" />
    <circle cx="8" cy="8" r="2" />
  </Icon>
);

export const EyeOff = () => (
  <Icon>
    <path d="M6.6 3.7A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.7 2.2M4.2 4.9A11 11 0 0 0 1.5 8S4 12.5 8 12.5a6.5 6.5 0 0 0 3-.7M2 2l12 12" />
  </Icon>
);

export const Undo = () => (
  <Icon>
    <path d="M5.5 3 2.5 6l3 3M2.5 6h7a3.75 3.75 0 0 1 0 7.5H6" />
  </Icon>
);

export const Redo = () => (
  <Icon>
    <path d="m10.5 3 3 3-3 3M13.5 6h-7a3.75 3.75 0 0 0 0 7.5H10" />
  </Icon>
);

export const Fit = () => (
  <Icon>
    <path d="M2.5 6V2.5H6m4 0h3.5V6m0 4v3.5H10m-4 0H2.5V10" />
  </Icon>
);

export const Tidy = () => (
  <Icon>
    <path d="M2.5 6h3.5v4H2.5zM10 2.5h3.5v3.5H10zM10 10h3.5v3.5H10zM6 8h2m2-3.75H8v7.5h2" />
  </Icon>
);

export const Upload = () => (
  <Icon>
    <path d="M8 10.5V2.5m-3 3 3-3 3 3M2.5 10.5v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2" />
  </Icon>
);

export const Download = () => (
  <Icon>
    <path d="M8 2.5v8m-3-3 3 3 3-3M2.5 10.5v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2" />
  </Icon>
);

export const Pointer = () => (
  <Icon>
    <path d="m3.5 2.5 9 4-4 1.5-1.5 4z" />
  </Icon>
);

export const Hand = () => (
  <Icon>
    <path d="M5.5 8V3.75a1 1 0 0 1 2 0V7.5m0-4.75a1 1 0 0 1 2 0V7.5m0-3.25a1 1 0 0 1 2 0V9.5a4 4 0 0 1-4 4h-.5a4 4 0 0 1-3.2-1.6L2 9.6a1 1 0 0 1 1.5-1.3l2 1.7" />
  </Icon>
);

export const Square = () => (
  <Icon>
    <rect x="2.5" y="3.5" width="11" height="9" rx="1" />
  </Icon>
);

export const Circle = () => (
  <Icon>
    <ellipse cx="8" cy="8" rx="5.5" ry="4.5" />
  </Icon>
);

export const Diamond = () => (
  <Icon>
    <path d="m8 2.5 5.5 5.5L8 13.5 2.5 8z" />
  </Icon>
);

export const Line = () => (
  <Icon>
    <path d="m3 13 10-10" />
  </Icon>
);

export const Arrow = () => (
  <Icon>
    <path d="m3 13 10-10m-5 0h5v5" />
  </Icon>
);

export const Pen = () => (
  <Icon>
    <path d="M2.5 13.5c2-.5 3-3 5-5.5s4-4.5 5.5-3.5-1 3.5-3 5-1.5 3 1.5 3.5" />
  </Icon>
);

export const Type = () => (
  <Icon>
    <path d="M3.5 4.5v-1h9v1M8 3.5v9m-2 0h4" />
  </Icon>
);

export const Fill = () => (
  <Icon>
    <rect x="2.5" y="3.5" width="11" height="9" rx="1" />
    <path
      d="M2.5 8.5h11v3a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"
      fill="currentColor"
    />
  </Icon>
);

export const Front = () => (
  <Icon>
    <rect x="2.5" y="2.5" width="7" height="7" rx="1" fill="currentColor" />
    <path d="M11.5 6.5h1a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-1" />
  </Icon>
);

export const Back = () => (
  <Icon>
    <rect x="6.5" y="6.5" width="7" height="7" rx="1" fill="currentColor" />
    <path d="M4.5 9.5h-1a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v1" />
  </Icon>
);

export const Copy = () => (
  <Icon>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
    <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
  </Icon>
);

export const Trash = () => (
  <Icon>
    <path d="M2.5 4.5h11m-8 0V3a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v1.5m-6.5 0 .5 8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1l.5-8" />
  </Icon>
);

export const ArrowUp = () => (
  <Icon>
    <path d="M8 13V3.5M3.5 8 8 3.5 12.5 8" />
  </Icon>
);

export const Stop = () => (
  <Icon>
    <rect x="4.5" y="4.5" width="7" height="7" rx="1" fill="currentColor" />
  </Icon>
);

export const Clock = () => (
  <Icon>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 4.75V8l2 1.5" />
  </Icon>
);

export const Handoff = () => (
  <Icon>
    <path d="M2.5 5.5h9m-2.5-3 3 3-3 3M13.5 10.5h-9m2.5-3-3 3 3 3" />
  </Icon>
);

export const Steps = () => (
  <Icon>
    <path d="m2.5 4.5 1 1 2-2M2.5 11l1 1 2-2M8.5 4.5h5M8.5 11h5" />
  </Icon>
);

export const Dots = () => (
  <Icon>
    <path d="M3.5 8h.01M8 8h.01M12.5 8h.01" stroke-width="2" />
  </Icon>
);

export const SmilePlus = () => (
  <Icon>
    <path d="M13.5 8A5.5 5.5 0 1 1 8 2.5" />
    <path d="M5.75 9.5a2.75 2.75 0 0 0 4.5 0M6 6.5h.01M10 6.5h.01M12.5 1.5v4M10.5 3.5h4" />
  </Icon>
);
