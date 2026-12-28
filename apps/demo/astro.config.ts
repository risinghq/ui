import solid from "@astrojs/solid-js";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /demo/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/demo",
  trailingSlash: "always",
  outDir: "../site/dist/demo",
  integrations: [solid(), ui({ prefs: true })],
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Schibsted Grotesk Variable",
      cssVariable: "--font-schibsted",
      options: {
        package: "@fontsource-variable/schibsted-grotesk",
        file: "index.css",
      },
      weights: ["400 900"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Martian Mono Variable",
      cssVariable: "--font-martian",
      options: {
        package: "@fontsource-variable/martian-mono",
        file: "index.css",
      },
      weights: ["100 800"],
      subsets: ["latin"],
      fallbacks: ["monospace"],
    },
  ],
  server: { port: Number(process.env.PORT) || 5174 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
