import { createApp } from "vue";

import Scene from "./Scene.vue";

export const start = () => createApp(Scene).mount("#app");
