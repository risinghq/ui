import { mount } from "svelte";

import Canvas from "./canvas.svelte";

mount(Canvas, { target: document.querySelector("#root")! });
