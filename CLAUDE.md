@AGENTS.md

# Proje kuralları (tasarım skill'lerinden önce gelir)

Bu projede üç tasarım skill'i kurulu: `impeccable`, `ui-ux-pro-max`, `design-taste-frontend` (kaynaklar ve lisanslar: `docs/SKILLS.md`).
Skill önerileri bu kurallarla çelişirse **bu kurallar geçerlidir**; çelişkiyi kullanıcıya söyle, sessizce uygulama.

- **İçerik uydurma.** Metin, rakam, müşteri, referans yalnızca `src/content/site.config.ts` ve mevcut sayfalardan gelir. Eksikse `[DOLDURULACAK]` yaz. Skill'lerin önerdiği "örnek" metinleri, istatistikleri ya da yer tutucu fotoğrafları (ör. `design-taste-frontend`'in paketlediği stok fotoğraflar) gerçek şirket içeriği gibi kullanma.
- **Marka sabittir.** Tasarım dili "Stüdyo"dur (`docs/DECISIONS.md` → K21): aydınlık zemin `#F4F5F7`, mürekkep laciverti yazı `#0B1426`, **tek** vurgu rengi `#0A5BE0`; kırmızı `#D21F4C` yalnızca uyarı/kritik durum. Renkler yalnızca `theme.colors` (arayüz) ve `theme.scene` (3D malzemeler) içinde. Arayüzde gradyan, neon, parlama (glow), gradyan yazı ve cam (blur) panel kullanılmaz. Logo dosyaları ve logonun kendi gradyanı (`#00E4FC → #00B3FF → #006BEF`, `src/lib/brand-mark.ts`) değiştirilmez. Fontlar IBM Plex Sans (başlık + metin) + IBM Plex Mono (etiket, teknik değer). Yeni palet/font önerisi uygulanmadan önce kullanıcıya sorulur.
- **Tek yapılandırma.** Metinler, renkler ve kamera konumları `site.config.ts`'te kalır; bileşenlere sabit metin/renk gömme.
- **3D.** Metin 3D sahneye gömülmez (HTML katmanında kalır). Sahne aydınlık bir ürün stüdyosudur: post-processing (bloom/vinyet) ve yıldız yok; MOBVEND ürünleri grafit + vurgu mavisi, üçüncü taraf cihazlar tek ton "kil" modeldir (K21). Hedef: masaüstü 60 fps, orta segment mobil 30 fps. `prefers-reduced-motion` ve WebGL olmayan tarayıcı yedeği korunur. Gizli durak gruplarına ışık ekleme (malzeme yeniden derlemesi = takılma); bkz. `docs/DECISIONS.md`.
- **Statik site (GitHub Pages).** Sunucu özelliği yok: Server Action, route handler'da `Request`, `cookies()`, `headers()`, next.config redirects/headers kullanılamaz. `public/` dosyalarına düz adres verilecekse `asset()` (`src/lib/base-path.ts`) kullan.
- **Lisans.** Telifli model, doku, font, müzik ya da fotoğraf ekleme; eklenen her varlığın lisansını README §7'ye yaz.
- **Bitti demeden önce:** `npm run typecheck`, `npm run lint`, `npm run build` hatasız; tarayıcı konsolunda hata yok.

## Skill'ler — ne zaman hangisi

- `impeccable` — mevcut sayfaları denetlemek ve iyileştirmek: `/impeccable audit`, `critique`, `polish`, `typeset`, `layout` … Design hook'u **kurulmadı** (her düzenlemede, onay dışında çalışır ve motor indirir); istenirse `npx impeccable install` ile kullanıcı kurar. Telemetri kapalı (`.impeccable/config.json`).
- `ui-ux-pro-max` — renk, tipografi, UX kuralları ve erişilebilirlik için başvuru veritabanı (`python .claude/skills/ui-ux-pro-max/scripts/search.py "<sorgu>" --domain ux`). Python 3 gerektirir.
- `design-taste-frontend` — sayfa düzeni ve "şablon gibi görünme" denetimi. Etkinken her tur sonunda yerel bir kontrol betiği (`scripts/gate.mjs`, Chrome ile) otomatik çalışır (Chrome açar; sayfadaki bağlantıları denetlerken ağa çıkabilir).
