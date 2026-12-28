// Renders the plush-toy art with headless Chrome's GPU: NightNight/art/ for Night Night, Animals, and
// resources/plush/ for Tap Tap Zoo and Where's the Ball?
//   node tools/plush/render.mjs                         everything
//   node tools/plush/render.mjs --only bear,bed         some models
//   node tools/plush/render.mjs --preview dir --s 0.5   quick look: flattened JPGs in dir, art untouched
import http from "node:http"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../..");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const preview = arg("preview"), chrome = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "plush-"));
let child;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"), chunks = [];
  if (req.method === "POST") {
    for await (const c of req) chunks.push(c);
    const data = Buffer.concat(chunks), name = path.basename(url.pathname);
    if (url.pathname === "/log") console.log(data.toString());
    else if (url.pathname.startsWith("/save/")) {
      const dir = name.includes(".preview.") ? preview : path.join(root, path.dirname(decodeURIComponent(url.pathname).slice(6)));
      if (dir) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), data); console.log("  wrote", name, Math.round(data.length / 1024) + " KB"); }
    } else if (url.pathname === "/done") { res.end(); child.kill(); server.close(); setTimeout(() => { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); process.exit(); }, 800); return; }
    return res.end();
  }
  const f = path.join(here, path.basename(url.pathname));
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", f.endsWith(".js") ? "text/javascript" : "text/html"); res.end(fs.readFileSync(f));
}).listen(0, "127.0.0.1", () => {
  const q = new URLSearchParams({ n: arg("n", "48"), s: arg("s", "1") });
  if (arg("only")) q.set("only", arg("only")); if (preview) q.set("preview", "1");
  child = spawn(chrome, ["--headless=new", "--no-first-run", "--disable-gpu-watchdog", "--user-data-dir=" + profile, `http://127.0.0.1:${server.address().port}/page.html?${q}`], { stdio: "ignore" });
});
