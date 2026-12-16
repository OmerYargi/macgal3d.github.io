import { Fragment, type CSSProperties } from "react";

/**
 * Başlığı harflerine ayırır: her harf sırayla, bulanıktan nete doğru içeri girer (globals.css → .ch).
 * Kelimeler bölünmez (.wd satır sonunda bütün kalır). Ekran okuyucular için başlığa `aria-label`
 * verilip bu çıktı `aria-hidden` bir sarmalayıcıya konmalıdır (harf harf okunmasın).
 * `offset`: aynı başlığın ikinci parçasında sıranın kaldığı yerden sürmesi için.
 */
export function Split({ text, offset = 0 }: { text: string; offset?: number }) {
  const words = text.split(" ").map((w) => Array.from(w));
  // her kelimenin ilk harfinin sırası
  const starts = words.map((_, i) => offset + words.slice(0, i).reduce((n, w) => n + w.length, 0));
  return (
    <>
      {words.map((chars, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span className="wd">
            {chars.map((ch, c) => (
              <span key={c} className="ch" style={{ "--i": starts[w] + c } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** Harf sayısı (boşluklar hariç) — bir sonraki parçanın `offset`i için */
export const splitLength = (text: string) => Array.from(text.replace(/ /g, "")).length;
