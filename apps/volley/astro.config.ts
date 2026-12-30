import svelte from "@astrojs/svelte";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /volley/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/volley",
  trailingSlash: "always",
  outDir: "../site/dist/volley",
  integrations: [svelte(), ui()],
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: "DM Sans Variable",
      cssVariable: "--font-dm",
      weights: ["100 1000"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
      options: { package: "@fontsource-variable/dm-sans", file: "index.css" },
    },
    {
      provider: fontProviders.npm({ remote: false }),
      name: "DM Sans Variable",
      cssVariable: "--font-dm-italic",
      weights: ["100 1000"],
      // No `styles`: Astro would check them against index.css, not `file`.
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
      options: {
        package: "@fontsource-variable/dm-sans",
        file: "wght-italic.css",
      },
    },
  ],
  server: { port: Number(process.env.PORT) || 5181 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
