import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import themes from "../themes.json";

const check = process.argv.includes("--check");
if (process.argv.slice(2).some((arg) => arg !== "--check")) {
  throw new Error("Usage: bun scripts/build.ts [--check]");
}

// tweakcn reads only these fields from :root and .dark.
const fields = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
  "font-sans",
  "font-serif",
  "font-mono",
  "radius",
  "spacing",
  "letter-spacing",
  "shadow-color",
  "shadow-opacity",
  "shadow-offset-x",
  "shadow-offset-y",
  "shadow-blur",
  "shadow-spread",
];
const aliases: Record<string, string> = {
  "shadow-offset-x": "shadow-x",
  "shadow-offset-y": "shadow-y",
  "letter-spacing": "tracking-normal",
};

function editorBlock(selector: string, tokens: Map<string, string>) {
  // A few themes specify a composite shadow with alpha in the color itself.
  const shadow = tokens.get("--shadow")?.split(/\s+/);
  const color = tokens.get("--shadow-color") ?? "";
  const alpha = color.match(/\s*\/\s*([\d.]+)\)$/);
  if (alpha && shadow) {
    tokens.set("--shadow-color", color.replace(alpha[0], ")"));
    tokens.set("--shadow-opacity", alpha[1]!);
    ["shadow-x", "shadow-y", "shadow-blur", "shadow-spread"].forEach((key, index) => {
      tokens.set("--" + key, shadow[index]!);
    });
  }

  function resolve(key: string, path: string[] = []): string {
    const value = tokens.get(key);
    if (!value || path.includes(key)) throw new Error("Missing or circular theme token " + key);
    return value.replace(/var\((--[\w-]+)\)/g, (_, ref: string) => resolve(ref, [...path, key]));
  }

  const body = fields.map((key) => {
    const value = resolve("--" + (aliases[key] ?? key));
    if (/var\(|url\(/.test(value)) throw new Error("Nonportable token " + key);
    return "  --" + key + ": " + value + ";";
  });
  return selector + " {\n" + body.join("\n") + "\n}\n";
}

// Gather flat declarations across repeated top-level token blocks.
function themeBlocks(css: string): Map<string, Map<string, string>> {
  const blocks = new Map<string, Map<string, string>>();
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  let selector = "";
  let body = "";
  let start = 0;
  for (let index = 0; index < stripped.length; index += 1) {
    const char = stripped[index];
    if (char === "{") {
      if (depth === 0) {
        selector = stripped.slice(start, index).trim();
        body = "";
      }
      depth += 1;
    } else if (char === "}") {
      if (--depth < 0) throw new Error("Unexpected closing brace");
      if (depth === 0) {
        const tokens = blocks.get(selector) ?? new Map<string, string>();
        for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
          tokens.set(match[1] ?? "", (match[2] ?? "").trim());
        }
        blocks.set(selector, tokens);
        start = index + 1;
      }
    } else if (depth === 1) {
      body += char;
    }
  }
  if (depth !== 0) throw new Error("Unbalanced CSS blocks");
  return blocks;
}

function compile(name: string, slug: string) {
  const full = readFileSync(join("full", slug + ".css"), "utf8");
  if (/@import|@theme|url\((?!["']?data:image\/svg\+xml)/i.test(full)) {
    throw new Error("Only standalone CSS and inline SVG are supported in " + slug);
  }
  const selector = "[data-theme='" + slug + "']";
  const blocks = themeBlocks(full);
  const light = blocks.get(selector);
  const dark = blocks.get(selector + ".dark");
  if (!light?.has("--background") || !dark?.has("--background")) {
    throw new Error("Missing light or dark tokens in " + slug);
  }
  const tweakcn =
    editorBlock(":root", new Map(light)) +
    "\n" +
    editorBlock(".dark", new Map([...light, ...dark]));
  return { name, slug, full, tweakcn };
}

const files = new Set<string>();
const names = new Set<string>();
for (const { name, slug } of themes) {
  if (!name.trim() || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Invalid theme entry: " + name);
  }
  if (names.has(name) || files.has(slug + ".css")) {
    throw new Error("Duplicate theme name or slug: " + name);
  }
  names.add(name);
  files.add(slug + ".css");
}
if (!files.size) throw new Error("Empty theme collection");
for (const folder of ["full", "tweakcn"]) {
  if (!existsSync(folder)) continue;
  for (const file of readdirSync(folder)) {
    if (file.endsWith(".css") && !files.has(file)) {
      throw new Error("Unlisted stylesheet: " + join(folder, file));
    }
  }
}

const collection = themes.map(({ name, slug }) => compile(name, slug));
const marker = "/*PANELWAKE_DATA*/";
const template = readFileSync("gallery.html", "utf8");
if (template.split(marker).length !== 2) throw new Error("Expected one gallery data marker");
// Avoid closing the script tag or starting an HTML comment inside a JSON string.
// Use a callback so replacement patterns in CSS stay literal.
const json = JSON.stringify(collection)
  .replaceAll("<", "\\u003c")
  .replaceAll("\u2028", "\\u2028")
  .replaceAll("\u2029", "\\u2029");
const html = template.replace(marker, () => json);

function output(path: string, contents: string) {
  if (existsSync(path) && readFileSync(path, "utf8") === contents) return;
  if (check) throw new Error("Stale output: " + path + ". Run bun scripts/build.ts");
  writeFileSync(path, contents);
}

if (!check) mkdirSync("tweakcn", { recursive: true });
for (const { slug, tweakcn } of collection) output(join("tweakcn", slug + ".css"), tweakcn);
output("index.html", html);
console.log((check ? "Verified " : "Built ") + collection.length + " themes and the gallery.");
