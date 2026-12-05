// The studio check. Fortuna OS runs this same check before it takes any change live, so run it yourself first:
//   npm run check
// It keeps the studio to marketing pages only: the pages talk to Fortuna OS only through src/kit.js,
// load nothing from outside, and carry no personal data.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const root = process.argv[2] || process.cwd();
const problems = [];
const say = (file, why) => problems.push(`${file}: ${why}`);

// 1. Only these files and folders.
const TOP = new Set(["package.json", "package-lock.json", "vite.config.js", "index.html", "README.md", "CLAUDE.md", "PROMPTING.md", ".gitignore", "src", "sample", "public", "scripts", ".git", "node_modules", "dist"]);
const EXT = new Set([".js", ".jsx", ".css", ".json", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".woff2", ".md", ".mjs"]);
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const n of readdirSync(root)) if (!TOP.has(n)) say(n, "not allowed in the studio (only src, sample, public and the set-up files)");
const files = ["src", "sample", "public", "scripts"].flatMap((d) => { try { return walk(join(root, d)); } catch { return []; } });
for (const f of files) {
  const rel = relative(root, f);
  if (!EXT.has(extname(f).toLowerCase())) say(rel, "file type not allowed");
  if (rel.startsWith("scripts/") && rel !== "scripts/guard.mjs") say(rel, "only the check lives in scripts/");
  if (statSync(f).size > 3 * 1024 * 1024) say(rel, "bigger than 3 MB: make the image smaller");
}

// 2. Code: talk to Fortuna OS only through src/kit.js, import only React and your own files.
const BANNED = [
  [/\bfetch\s*\(/, "fetch (use kit.js)"], [/XMLHttpRequest|WebSocket|EventSource|sendBeacon/, "network calls (use kit.js)"],
  [/localStorage|sessionStorage|indexedDB|document\.cookie/, "browser storage (save through kit.save)"],
  [/\beval\s*\(|new\s+Function|\bFunction\s*\(/, "running text as code"], [/\bimport\s*\(/, "loading code on the fly"],
  [/importScripts|serviceWorker|SharedWorker|new\s+Worker/, "workers"], [/\bglobalThis\b|\bwindow\s*\[|\bself\s*\[/, "reaching around the page"],
  [/window\.(top|parent|opener)|\b(parent|top|opener)\.(postMessage|location|document)/, "reaching out of the frame (use kit.js)"], [/postMessage/, "messages (use kit.js)"],
  [/dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML/, "raw HTML"], [/<script|<iframe|<object|<embed/i, "embedded scripts or frames"],
];
const IMPORTS = new Set(["react", "react-dom", "react-dom/client", "react/jsx-runtime"]);
for (const f of files.filter((x) => /\.(jsx?|mjs)$/.test(x) && !x.endsWith("scripts/guard.mjs"))) {
  const rel = relative(root, f);
  // Comments are left out of the check (whole-line // comments and /* */ blocks only).
  const src = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  // src/kit.js is the one file allowed to send messages to Fortuna OS; it is replaced by the app's own copy anyway.
  const kitOnly = (what) => rel === "src/kit.js" && /^(messages|reaching out of the frame)/.test(what);
  for (const [re, what] of BANNED) if (re.test(src) && !kitOnly(what)) say(rel, `not allowed: ${what}`);
  for (const m of src.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|require\s*\(\s*['"]([^'"]+)['"]/g)) {
    const spec = m[1] || m[2] || m[3];
    if (!spec.startsWith(".") && !IMPORTS.has(spec)) say(rel, `imports "${spec}": only React and your own files (ask for anything else)`);
    if (spec.startsWith(".") && /\.\.\/\.\.\//.test(spec) && !relative(root, join(f, "..", spec)).match(/^(src|sample)\//)) say(rel, `imports "${spec}" from outside the studio`);
  }
}

// 3. No personal data anywhere: no phone numbers, no email addresses (guests, staff, suppliers).
const PRIVATE = [[/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, "an email address"], [/(?:\+65[\s-]?)?\b[689]\d{3}[\s-]?\d{4}\b/, "a phone number"]];
for (const f of files.filter((x) => /\.(jsx?|json|css|md)$/.test(x) && !x.endsWith("scripts/guard.mjs"))) {
  const rel = relative(root, f);
  const src = readFileSync(f, "utf8");
  for (const [re, what] of PRIVATE) if (re.test(src)) say(rel, `contains ${what}: personal data stays out of the studio`);
}

// 4. Packages: React only, no install scripts.
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const OK_DEPS = new Set(["react", "react-dom"]);
const OK_DEV = new Set(["vite", "@vitejs/plugin-react"]);
for (const d of Object.keys(pkg.dependencies || {})) if (!OK_DEPS.has(d)) say("package.json", `package "${d}" is not on the list (ask for it)`);
for (const d of Object.keys(pkg.devDependencies || {})) if (!OK_DEV.has(d)) say("package.json", `package "${d}" is not on the list (ask for it)`);
for (const s of Object.keys(pkg.scripts || {})) if (/^(pre|post)?install$|^prepare$|^pre|^post/.test(s)) say("package.json", `script "${s}" not allowed`);

if (problems.length) {
  console.error(`The studio check found ${problems.length} thing(s) to fix:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Studio check passed.");
