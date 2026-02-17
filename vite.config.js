import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "dist",
    assetsDir: "assets",
    // sourcemap: true, // Uncomment if you want source maps in production
  },
  server: {
    port: 3000,
    open: true,
  },
});
