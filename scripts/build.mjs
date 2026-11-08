// يبني الواجهة كملفات ثابتة (HTML/JS/CSS) تشتغل بدون سيرفر ولا إنترنت
import { build } from "esbuild";
import { compile } from "tailwindcss";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const web = path.join(root, "web");
const out = process.env.WEB_OUT || path.join(root, "android/app/src/main/assets/www");

// مكان الحزم: node_modules المحلي، أو مسار بديل عبر NODE_MODULES_DIR
const nodeModules = process.env.NODE_MODULES_DIR || path.join(root, "node_modules");
const req = createRequire(path.join(nodeModules, "x.js"));

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// 1) JavaScript
await build({
  entryPoints: [path.join(web, "src/main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["chrome90"],
  jsx: "automatic",
  outfile: path.join(out, "app.js"),
  nodePaths: [nodeModules],
  alias: {
    "@": path.join(web, "src"),
    "lucide-react": path.join(web, "src/lib/lucide-shim.ts"),
  },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "info",
});

// 2) Tailwind CSS: نجمع أسماء الكلاسات من الكود ونبني CSS جاهز
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}
const files = [...walk(path.join(web, "src")), path.join(web, "public/index.html")].filter((f) =>
  /\.(tsx?|html)$/.test(f)
);
const candidates = new Set();
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  for (const tok of text.split(/[\s"'`{}()<>,;=]+/)) {
    if (tok && tok.length < 200) candidates.add(tok);
  }
}
// ملاحظة: التوكنات اللي مش كلاسات بيتم تجاهلها تلقائياً من Tailwind

const cssSource = fs.readFileSync(path.join(web, "src/app.css"), "utf8");
const twDir = path.dirname(req.resolve("tailwindcss/package.json"));
const compiler = await compile(cssSource, {
  base: twDir,
  async loadStylesheet(id, base) {
    let file;
    if (id === "tailwindcss") file = path.join(twDir, "index.css");
    else if (id.startsWith("tailwindcss/")) file = path.join(twDir, id.slice("tailwindcss/".length) + (id.endsWith(".css") ? "" : ".css"));
    else file = path.resolve(base, id);
    return { path: file, base: path.dirname(file), content: fs.readFileSync(file, "utf8") };
  },
});
const css = compiler.build([...candidates]);
fs.writeFileSync(path.join(out, "app.css"), css);

// 3) الملفات الثابتة
for (const f of fs.readdirSync(path.join(web, "public"))) {
  fs.cpSync(path.join(web, "public", f), path.join(out, f), { recursive: true });
}
console.log("OK ->", out, "| css:", (css.length / 1024).toFixed(1), "KB");
