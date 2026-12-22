import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig } from "astro/config";

// The ui site serves this build under /kiln/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/kiln",
  trailingSlash: "always",
  outDir: "../site/dist/kiln",
  integrations: [solid(), ui()],
  server: { port: Number(process.env.PORT) || 5178 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
