import { STAGES } from "@risinghq/ui/fluid";
import { Fluid, type FluidStage } from "@risinghq/ui/vue/fluid";
import { createApp, defineComponent, h, ref } from "vue";

const USAGE = `<script setup>
import { Fluid } from "@risinghq/ui/vue/fluid";
</script>

<template>
  <Fluid
    phrase="Hello"
    stage="final"
    :wave="0.41"
    :ior="1.34"
    class="hero"
    aria-label="A pale fluid gradient"
  />
</template>`;

// Written with render functions so tsc checks it without a .vue compiler.
const Demo = defineComponent(() => {
  const phrase = ref("Built once, used in Vue");
  const stage = ref<FluidStage>("final");
  const wave = ref(0.41);

  return () => [
    h("header", { class: "hero fluid-hero" }, [
      h(Fluid, {
        phrase: phrase.value,
        stage: stage.value,
        wave: wave.value,
        "aria-label":
          "A pale fluid gradient with a ripple that follows the typed text",
      }),
      h("div", { class: "hero-title" }, [
        h("p", { class: "tag" }, [
          h("span", { class: "badge" }, "Vue"),
          " @risinghq/ui/vue",
        ]),
        h("h1", "Fluid"),
      ]),
      h("a", { class: "home", href: "/" }, "All experiments"),
    ]),
    h("nav", { class: "controls", "aria-label": "Settings" }, [
      h("label", { class: "field" }, [
        "Text",
        h("input", {
          class: "text",
          maxlength: 60,
          value: phrase.value,
          onInput: (e: Event) => {
            phrase.value = (e.target as HTMLInputElement).value;
          },
        }),
      ]),
      h("label", { class: "field" }, [
        "Stage",
        h(
          "select",
          {
            class: "text",
            value: stage.value,
            onChange: (e: Event) => {
              stage.value = (e.target as HTMLSelectElement).value as FluidStage;
            },
          },
          STAGES.map((s) => h("option", { key: s }, s)),
        ),
      ]),
      h("label", { class: "field" }, [
        "Wave height",
        h("input", {
          type: "range",
          min: 0,
          max: 1,
          step: 0.01,
          value: wave.value,
          onInput: (e: Event) => {
            wave.value = Number((e.target as HTMLInputElement).value);
          },
        }),
        h("output", wave.value.toFixed(2)),
      ]),
    ]),
    h("main", { class: "usage page prose", "data-width": "narrow" }, [
      h("h2", "Use it"),
      h(
        "p",
        "Props named after the scene's options drive it; every other attribute goes to the canvas. The scene pauses off screen, holds a still frame under reduced motion, and shares one WebGL context with every other scene on the page.",
      ),
      h("pre", { tabindex: 0 }, [h("code", USAGE)]),
    ]),
  ];
});

const root = document.getElementById("root");
if (root) createApp(Demo).mount(root);
