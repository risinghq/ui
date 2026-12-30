import { Icon } from "@risinghq/ui/solid/icon";
import { Slider } from "@risinghq/ui/solid/range";
import { ReplyBar } from "@risinghq/ui/solid/reply-bar";
import { Select } from "@risinghq/ui/solid/select";
import { spring } from "@risinghq/ui/spring";
import { Bookmark, Heart, Plus } from "lucide";
import { createMemo, createSignal } from "solid-js";

const send = () => new Promise((resolve) => setTimeout(resolve, 900));

const fills = [
  { value: "var(--primary)", label: "Primary" },
  { value: "var(--accent-fill)", label: "Accent" },
];

export default function Tuned() {
  const [pace, setPace] = createSignal(465);
  const [bounce, setBounce] = createSignal(0.3);
  const [fade, setFade] = createSignal(230);
  const [travel, setTravel] = createSignal(1);
  const [height, setHeight] = createSignal(52);
  const [fill, setFill] = createSignal("var(--accent-fill)");

  const move = createMemo(() => spring({ duration: pace(), bounce: bounce() }));
  const tokens = () => ({
    "--reply-bar-duration": `${move().duration}ms`,
    "--reply-bar-ease": move().easing,
    "--reply-bar-fade": `${fade()}ms`,
    "--reply-bar-travel": travel(),
    "--reply-bar-height": `${height()}px`,
    "--reply-bar-fill": fill(),
  });

  return (
    <div class="ui-stack" style={{ width: "100%", "--stack-gap": "2rem" }}>
      <div style={{ "text-align": "center", ...tokens() }}>
        <ReplyBar
          label="Send a message"
          action={send}
          end={
            <button type="button" aria-label="New message">
              <Icon icon={Plus} stroke-width="3" />
            </button>
          }
        >
          <button type="button" aria-label="Like">
            <Icon icon={Heart} />
          </button>
          <button type="button" aria-label="Bookmark">
            <Icon icon={Bookmark} />
          </button>
        </ReplyBar>
      </div>

      <div class="ui-auto-grid" style={{ "--grid-min": "13rem" }}>
        <Slider
          label="Duration"
          min={150}
          max={1500}
          step={5}
          value={pace()}
          onValueChange={setPace}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Bounce"
          min={0}
          max={0.6}
          step={0.05}
          value={bounce()}
          onValueChange={setBounce}
          format={{ style: "percent" }}
        />
        <Slider
          label="Fade"
          min={0}
          max={600}
          step={10}
          value={fade()}
          onValueChange={setFade}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Travel"
          min={0}
          max={2}
          step={0.1}
          value={travel()}
          onValueChange={setTravel}
          format={{ style: "percent" }}
        />
        <Slider
          label="Height"
          min={44}
          max={68}
          step={2}
          value={height()}
          onValueChange={setHeight}
          format={(px) => `${px} px`}
        />
        <Select
          label="Filled buttons"
          options={fills}
          value={fill()}
          onValueChange={(value) => value && setFill(value)}
        />
      </div>
    </div>
  );
}
