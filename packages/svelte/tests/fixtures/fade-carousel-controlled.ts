import { mount } from "svelte";

import ControlledFadeCarousel from "./fade-carousel-controlled.svelte";

mount(ControlledFadeCarousel, { target: document.querySelector("#root")! });
