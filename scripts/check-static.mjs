import { readFile } from "node:fs/promises";
import { parse } from "parse5";
import postcss from "postcss";

let valid = true;
for (const file of ["index.html", "clientes.html"]) {
  parse(await readFile(file, "utf8"), {
    onParseError(error) {
      valid = false;
      console.error(`${file}:${error.startLine}:${error.startCol}: ${error.code}`);
    },
  });
}
postcss.parse(await readFile("styles.css", "utf8"), { from: "styles.css" });
if (!valid) process.exitCode = 1;
