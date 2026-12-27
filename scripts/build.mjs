import { cp, mkdir, rm } from "node:fs/promises";

// Publish only browser assets: server code, tests and local files stay private.
const output = new URL("../dist/", import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const path of ["index.html", "assets", "notices", "qq", "storm", "tt"]) {
  await cp(new URL(`../${path}`, import.meta.url), new URL(path, output), { recursive: true });
}
console.log("Return to 2008: static assets ready in dist/");
