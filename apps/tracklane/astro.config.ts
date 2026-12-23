import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /tracklane/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/tracklane",
  trailingSlash: "always",
  outDir: "../site/dist/tracklane",
  integrations: [solid(), ui({ context: false, intro: true, onView: true })],
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Inter Variable",
      cssVariable: "--font-inter",
      options: { package: "@fontsource-variable/inter", file: "index.css" },
      weights: ["100 900"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
  ],
  server: { port: Number(process.env.PORT) || 5176 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
