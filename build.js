import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (file) => readFileSync("src/" + file + ".js", "utf8");
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/laundry-card.js",
  "(()=>{\n" +
    read("model").replace("export function", "function") +
    "\n" +
    read("card").replace(/^import .*$/m, "") +
    "\n})();\n",
);
