import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Library build for npm. The demo app uses vite.config.js.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: "lib",
    minify: false,
    lib: {
      entry: { index: "src/index.ts", rapier: "src/rapier.ts" },
      formats: ["es"],
    },
    rollupOptions: {
      external: [/^react($|\/)/, /^three($|\/)/, /^@react-three\//],
    },
  },
});
