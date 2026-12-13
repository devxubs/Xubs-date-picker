import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  treeshake: true,
  splitting: false,
  sourcemap: false,
  clean: true,
  // Peer dependencies and runtime dependencies stay external.
  external: ["react", "react-dom", "@mui/material", "react-date-range", "date-fns"],
  // "use client" is prepended by scripts/finalize-dist.mjs (esbuild
  // strips module-level directives during bundling).
  outExtension: ({ format }) => ({ js: format === "cjs" ? ".cjs" : ".js" }),
});
