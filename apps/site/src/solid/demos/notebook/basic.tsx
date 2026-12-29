import { Notebook } from "@risinghq/ui/solid/notebook";

const RULED =
  "linear-gradient(transparent calc(100% - 1px), var(--border-strong) 0) 0 0 / 100% 1.6em";

const Day = (props: { day: number }) => (
  <>
    <div style={{ color: "var(--fg-muted)" }}>March</div>
    <strong>Day {props.day}</strong>
    <div
      style={{
        "block-size": "14.4em",
        "margin-block-start": "0.4em",
        background: RULED,
      }}
    />
  </>
);

export default function Basic() {
  return (
    <Notebook
      label="Diary"
      pages={Array.from({ length: 8 }, (_, i) => () => <Day day={i + 4} />)}
    />
  );
}
