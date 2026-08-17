import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const repository = "process-assessment";
const outputRoot = path.resolve("dist/client");
const routes = ["client-communications", "medical-workflow"];
const textExtensions = new Set([".css", ".html", ".js", ".json", ".map", ".rsc"]);

function addRepositoryPrefix(content) {
  return content
    .replaceAll(`/${repository}/_next/`, "/_next/")
    .replaceAll(`/${repository}/favicon.svg`, "/favicon.svg")
    .replaceAll("/_next/", `/${repository}/_next/`)
    .replaceAll(/(?<![/\w-])_next\/static\//g, `${repository}/_next/static/`)
    .replaceAll("/favicon.svg", `/${repository}/favicon.svg`);
}

async function collectTextFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectTextFiles(entryPath)));
    if (entry.isFile() && textExtensions.has(path.extname(entry.name))) files.push(entryPath);
  }
  return files;
}

for (const filePath of await collectTextFiles(outputRoot)) {
  const html = await readFile(filePath, "utf8");
  await writeFile(filePath, addRepositoryPrefix(html));
}

for (const route of routes) {
  const routeDirectory = path.join(outputRoot, route);
  await mkdir(routeDirectory, { recursive: true });
  await rename(
    path.join(outputRoot, `${route}.html`),
    path.join(routeDirectory, "index.html"),
  );
}
