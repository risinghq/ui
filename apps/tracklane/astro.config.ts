import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig } from "astro/config";

// The ui site serves this build under /tracklane/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/tracklane",
  trailingSlash: "always",
  outDir: "../site/dist/tracklane",
  integrations: [solid(), ui({ intro: true, onView: true })],
  server: { port: Number(process.env.PORT) || 5176 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
