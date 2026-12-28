import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /kiln/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/kiln",
  trailingSlash: "always",
  outDir: "../site/dist/kiln",
  integrations: [solid(), ui({ context: false, prefs: true })],
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Geist Variable",
      cssVariable: "--font-geist",
      options: { package: "@fontsource-variable/geist", file: "index.css" },
      weights: ["100 900"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Geist Mono Variable",
      cssVariable: "--font-geist-mono",
      options: {
        package: "@fontsource-variable/geist-mono",
        file: "index.css",
      },
      weights: ["100 900"],
      subsets: ["latin"],
      fallbacks: ["monospace"],
    },
  ],
  server: { port: Number(process.env.PORT) || 5178 },
  vite: {
    server: { strictPort: !!process.env.PORT },
    // MapLibre is one 990 kB chunk that only the regions page imports.
    build: { chunkSizeWarningLimit: 1000 },
  },
  devToolbar: { enabled: false },
});
