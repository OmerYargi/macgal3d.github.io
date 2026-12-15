import { home } from "@/content/site.config";
import { MobvendMark } from "@/components/ui/MobvendMark";

/**
 * Marka yükleme ekranı. Sunucuda render edilir ve yalnızca ana sayfada kullanılır.
 * - 3D sahne ilk karelerini çizince `html[data-scene="ready"]` yazılır ve ekran kaybolur.
 * - Sahne gecikirse ya da JS çalışmazsa CSS ekranı en geç 2,4 sn'de kendiliğinden kaldırır.
 * - pointer-events: none — yükleme sırasında bile sayfa tıklanabilir/kaydırılabilir kalır.
 */
export function Loader() {
  return (
    <div className="site-loader" role="status" aria-label={home.loader.label}>
      <div className="flex flex-col items-center gap-8">
        <MobvendMark draw idPrefix="loader-mark" className="w-20 sm:w-24" />
        <span aria-hidden="true" className="block h-px w-32 overflow-hidden bg-line-strong">
          <span className="loader-bar block h-full w-full bg-ink" />
        </span>
      </div>
    </div>
  );
}
