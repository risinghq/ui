import { resolveOptions } from "@risinghq/ui";
import { shoot, shot, type Filming, type ShotOptions } from "@risinghq/ui/shot";
import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watch,
  type DefineComponent,
  type PropType,
} from "vue";

export type { Pose, ShotOptions, ShotStage } from "@risinghq/ui/shot";

export type ShotProps = Partial<ShotOptions>;

const props = {
  shots: { type: Array as PropType<ShotOptions["shots"]>, default: undefined },
  hold: { type: Number, default: undefined },
  speed: { type: Number, default: undefined },
  heading: { type: Number, default: undefined },
  aperture: { type: Number, default: undefined },
  perspective: { type: Number, default: undefined },
  stage: {
    type: String as PropType<ShotOptions["stage"]>,
    default: undefined,
  },
} satisfies Record<keyof ShotOptions, unknown>;

/**
 * Films its default slot through the shot camera. The server renders it
 * flat; the camera starts in onMounted. Other attributes fall through to the
 * frame.
 */
export const Shot = defineComponent({
  name: "Shot",
  props,
  setup(p, { slots }) {
    const frame = shallowRef<HTMLDivElement>();
    const set = shallowRef<HTMLDivElement>();
    let filming: Filming | undefined;
    const options = () => resolveOptions(shot, p as Partial<ShotOptions>);

    onMounted(() => {
      if (frame.value && set.value) {
        filming = shoot(frame.value, set.value, options());
      }
    });
    watch(
      Object.keys(props).map((k) => () => p[k as keyof ShotOptions]),
      () => filming?.set(options()),
    );
    onBeforeUnmount(() => filming?.destroy());

    return () =>
      h("div", { ref: frame, "data-shot": "" }, [
        h("div", { ref: set, "data-shot-set": "" }, slots.default?.()),
      ]);
  },
}) as unknown as DefineComponent<ShotProps>;
