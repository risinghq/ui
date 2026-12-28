import { createVaporApp } from "vue-vapor";

import Scene from "./Scene.vue";

export const start = () => createVaporApp(Scene as never).mount("#app");
