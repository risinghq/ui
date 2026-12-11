import { mount } from "svelte";

import Demo from "./Demo.svelte";

const root = document.getElementById("root");
if (root) mount(Demo, { target: root });
