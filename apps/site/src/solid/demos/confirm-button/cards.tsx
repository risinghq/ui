import type { ConfirmOption } from "@risinghq/ui/solid/confirm-button";

function CardArt(props: { colour: string }) {
  return (
    <svg viewBox="0 0 32 22" aria-hidden="true">
      <rect width="32" height="22" rx="4" fill={props.colour} />
      <rect y="5" width="32" height="4" fill="#000" opacity="0.35" />
      <rect x="4" y="14" width="10" height="3" rx="1.5" fill="#fff" />
    </svg>
  );
}

export const cards = (): ConfirmOption[] => [
  {
    value: "work",
    label: "Work ·· 5634",
    icon: <CardArt colour="oklch(0.5 0.17 262)" />,
  },
  {
    value: "home",
    label: "Home ·· 0912",
    icon: <CardArt colour="oklch(0.62 0.17 35)" />,
  },
  {
    value: "travel",
    label: "Travel ·· 7788",
    icon: <CardArt colour="oklch(0.55 0.12 165)" />,
  },
];
