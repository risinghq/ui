import svelte from "@astrojs/svelte";
import { ui } from "@risinghq/ui/astro";
import { defineConfig, fontProviders } from "astro/config";

// The ui site serves this build under /cairn/. `cap browser check --serve`
// picks a free port and passes it in PORT.
export default defineConfig({
  site: "https://ui.rising.sh",
  base: "/cairn",
  trailingSlash: "always",
  outDir: "../site/dist/cairn",
  integrations: [svelte(), ui()],
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: "Figtree Variable",
      cssVariable: "--font-figtree",
      options: {
        package: "@fontsource-variable/figtree",
        file: "index.css",
      },
      weights: ["300 900"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
  ],
  server: { port: Number(process.env.PORT) || 5181 },
  vite: { server: { strictPort: !!process.env.PORT } },
  devToolbar: { enabled: false },
});
