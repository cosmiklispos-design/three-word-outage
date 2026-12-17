// Three-Word Outage — writes one three-word production outage alert
// with a parenthetical reason (gate: 1-140 characters) to entry.txt.
// Node standard library only; no network, no dependencies.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const alert = readFileSync(join(here, "entry.txt"), "utf8")
  .replace(/^\uFEFF/, "")
  .trim();

// The brief asks for exactly three words before the parenthesis.
const beforeParen = alert.split("(")[0].trim();
const wordCount = beforeParen === "" ? 0 : beforeParen.split(/\s+/).length;
const reason = alert.slice(alert.indexOf("(") + 1, -1).trim();
if (
  alert.length < 1 ||
  alert.length > 140 ||
  alert.includes("\n") ||
  wordCount !== 3 ||
  reason.length < 1 ||
  !alert.endsWith(")")
) {
  throw new Error(
    `alert must be one line, 1-140 chars, three words then a ` +
      `parenthetical reason; got ${alert.length} chars, ${wordCount} words`,
  );
}

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), alert + "\n", "utf8");
console.log(`entry.txt: ${alert.length} characters -> ${join(outDir, "entry.txt")}`);
