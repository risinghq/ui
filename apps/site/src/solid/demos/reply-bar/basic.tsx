import { Icon } from "@risinghq/ui/solid/icon";
import { ReplyBar } from "@risinghq/ui/solid/reply-bar";
import { Heart, Plus, Smile } from "lucide";
import { createSignal } from "solid-js";

const send = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function Basic() {
  const [isLiked, setLiked] = createSignal(false);

  return (
    <div style={{ width: "100%", "text-align": "center" }}>
      <ReplyBar
        label="Write a reply"
        action={send}
        end={
          <button type="button" aria-label="New post">
            <Icon icon={Plus} stroke-width="3" />
          </button>
        }
      >
        <button type="button" aria-label="Add a reaction">
          <Icon icon={Smile} stroke-width="2.25" />
        </button>
        <button
          type="button"
          aria-label="Like"
          aria-pressed={isLiked() ? "true" : "false"}
          onClick={() => setLiked(!isLiked())}
        >
          <Icon
            icon={Heart}
            stroke-width="2.25"
            fill={isLiked() ? "currentColor" : "none"}
          />
        </button>
      </ReplyBar>
    </div>
  );
}
