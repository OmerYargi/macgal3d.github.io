// Build sonrası (postbuild): eski WordPress adresleri için out/ içine anında yönlendiren sayfalar yazar.
// GitHub Pages 301 veremez; Google, gecikmesiz meta refresh'i kalıcı yönlendirme gibi değerlendirir,
// canonical etiketi de hedefi gösterir. Kalıp kuralları (wp-content/uploads vb.) 404 sayfasında işlenir.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "out");
if (!fs.existsSync(out)) {
  console.error("out/ bulunamadı — önce `next build` çalışmalı.");
  process.exit(1);
}

const rules = JSON.parse(fs.readFileSync(path.join(root, "src/lib/legacy-redirects.json"), "utf8"));
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mobvend.com").replace(/\/$/, "");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

let n = 0;
for (const [from, to] of Object.entries(rules.exact)) {
  const dir = path.join(out, ...from.split("/").filter(Boolean));
  const file = path.join(dir, "index.html");
  if (fs.existsSync(file)) continue; // gerçek bir sayfanın üzerine yazma
  const href = esc(`${base}${to}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    file,
    `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Yönlendiriliyor…</title>` +
      // canonical çapasız yazılır (arama motorları "#…" bölümünü zaten yok sayar)
      `<link rel="canonical" href="${esc(site + to.split("#")[0])}">` +
      `<meta http-equiv="refresh" content="0; url=${href}"></head>` +
      `<body><p>Bu sayfa taşındı: <a href="${href}">${href}</a></p></body></html>\n`,
  );
  n++;
}

// Windows'ta yerel build için düzeltme: Next 16.3 dışa aktarımı ön-yükleme (prefetch) dosyalarının adını
// yalnızca "/" ayıracıyla düzleştiriyor; Windows'ta "\\" kaldığı için "__next.iletisim/__PAGE__.txt" gibi alt klasörler
// oluşuyor, istemci ise "__next.iletisim.__PAGE__.txt" istiyor. GitHub Actions (Linux) build'inde bu sorun yok.
if (process.platform === "win32") {
  let fixed = 0;
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (!e.isDirectory()) continue;
      if (e.name.startsWith("__next.")) {
        const files = fs.readdirSync(full, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
        for (const f of files) {
          const rel = path.relative(full, path.join(f.parentPath, f.name)).split(path.sep);
          fs.renameSync(path.join(f.parentPath, f.name), path.join(dir, [e.name, ...rel].join(".")));
          fixed++;
        }
        fs.rmSync(full, { recursive: true });
      } else walk(full);
    }
  };
  walk(out);
  if (fixed) console.log(`Windows: ${fixed} ön-yükleme dosyası adı düzeltildi`);
}

// GitHub Pages'te Jekyll'in "_next" klasörünü atlamaması için (Actions ile yayında gerekmez, zararsız)
fs.writeFileSync(path.join(out, ".nojekyll"), "");
console.log(`Statik çıktı hazır: out/ (${n} eski adres yönlendirmesi${base ? `, alt klasör ${base}` : ""})`);
