import { Fluid } from "@risinghq/ui/vue/fluid";
import { defineComponent, h, ref } from "vue";

// Written with render functions so tsc checks it without a .vue compiler.
/** A fluid gradient whose phrase follows a ref. */
export default defineComponent(() => {
  const phrase = ref("Built once, used in Vue");
  return () => [
    h("div", { class: "ui-demo-stage" }, [
      h(Fluid, {
        phrase: phrase.value,
        "aria-label": "A fluid gradient behind the phrase",
      }),
    ]),
    h("input", {
      "data-slot": "input",
      "aria-label": "Phrase",
      maxlength: 60,
      value: phrase.value,
      onInput: (e: Event) => {
        phrase.value = (e.target as HTMLInputElement).value;
      },
    }),
  ];
});
