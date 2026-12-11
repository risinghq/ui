import { defineConfig } from "vite";

// `cap browser check --serve` picks a free port and passes it in PORT.
export default defineConfig({
  server: {
    port: Number(process.env.PORT) || 5173,
    strictPort: !!process.env.PORT,
  },
});
