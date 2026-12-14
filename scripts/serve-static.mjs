// out/ klasörünü yerelde GitHub Pages gibi sunar (bağımlılık yok): `npm run preview` → http://localhost:3000
// - /iletisim/ → out/iletisim/index.html, bulunamayan adres → out/404.html (404 durum koduyla)
// - NEXT_PUBLIC_BASE_PATH ile build edildiyse aynı alt klasörden sunar (ör. /mobvend-3d/)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const out = path.resolve("out");
const port = Number(process.env.PORT ?? 3000);
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".ico": "image/x-icon", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".mp4": "video/mp4",
  ".woff2": "font/woff2", ".glb": "model/gltf-binary",
};

if (!fs.existsSync(out)) {
  console.error("out/ yok — önce `npm run build` çalıştırın.");
  process.exit(1);
}

http
  .createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    if (base) {
      if (!p.startsWith(base)) return send(res, 404, path.join(out, "404.html"));
      p = p.slice(base.length) || "/";
    }
    let file = path.join(out, p);
    if (!file.startsWith(out)) return send(res, 403);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!p.endsWith("/")) {
        res.writeHead(301, { Location: `${base}${p}/` }).end();
        return;
      }
      file = path.join(file, "index.html");
    }
    if (fs.existsSync(file)) send(res, 200, file);
    else send(res, 404, path.join(out, "404.html"));
  })
  .listen(port, () => console.log(`Statik önizleme: http://localhost:${port}${base}/`));

function send(res, status, file) {
  if (!file || !fs.existsSync(file)) return res.writeHead(status).end();
  res.writeHead(status, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}
