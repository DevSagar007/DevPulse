import { defineConfig } from "tsup";

// Bundles src into dist/ (npm packages stay external)
export default defineConfig({
  entry: ["src/app.ts", "src/server.ts", "src/db/init.ts"],
  format: ["esm"],
  target: "node24",
  outDir: "dist",
  clean: true,
  // Vercel needs dist/app.js to be one complete file
  splitting: false,
  sourcemap: true,
});
