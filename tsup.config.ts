import { defineConfig } from "tsup";

// Bundles src into dist/ (npm packages stay external)
export default defineConfig({
  entry: ["src/server.ts", "src/db/init.ts"],
  format: ["esm"],
  target: "node24",
  outDir: "dist",
  clean: true,
  sourcemap: true,
});
