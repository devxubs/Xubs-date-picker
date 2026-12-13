// Ship react-date-range's CSS as this package's `styles.css` export so
// consumers have one documented import: `xubs-date-picker/styles.css`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rdrRoot = dirname(require.resolve("react-date-range/package.json"));

const main = readFileSync(join(rdrRoot, "dist/styles.css"), "utf8");
const theme = readFileSync(join(rdrRoot, "dist/theme/default.css"), "utf8");

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(
  join(root, "dist/styles.css"),
  `/* xubs-date-picker styles (bundled from react-date-range, MIT) */\n${main}\n${theme}\n`,
);
console.log("dist/styles.css written");

// Prepend the React Server Components directive so Next.js App Router
// consumers can import the picker from a Server Component file.
// (tsup/esbuild strips module-level directives, hence this step.)
for (const file of ["dist/index.js", "dist/index.cjs"]) {
  const path = join(root, file);
  const code = readFileSync(path, "utf8");
  if (!code.startsWith('"use client"')) {
    writeFileSync(path, `"use client";\n${code}`);
  }
}
console.log('"use client" directive added');
