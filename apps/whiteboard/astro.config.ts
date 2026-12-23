import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /whiteboard/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/whiteboard",
  trailingSlash: "always",
  outDir: "../site/dist/whiteboard",
  integrations: [solid(), ui()],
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
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Kalam",
      cssVariable: "--font-kalam",
      options: { package: "@fontsource/kalam", file: "400.css" },
      weights: ["400"],
      subsets: ["latin"],
      fallbacks: ["Comic Sans MS", "cursive"],
    },
  ],
  server: { port: Number(process.env.PORT) || 5177 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
