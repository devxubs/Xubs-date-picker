import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// Demo consumes the package the way a real user would: source entry for
// HMR, and the built `styles.css` export (run `npm run build` first).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: "xubs-date-picker/styles.css",
        replacement: fileURLToPath(new URL("../dist/styles.css", import.meta.url)),
      },
      {
        find: "xubs-date-picker",
        replacement: fileURLToPath(new URL("../src/index.ts", import.meta.url)),
      },
    ],
  },
});
