/**
 * Site bir alt klasörde yayınlanıyorsa (ör. https://kullanici.github.io/mobvend-3d/) o klasör.
 * Özel alan adında (mobvend.com) boştur. Build sırasında NEXT_PUBLIC_BASE_PATH ile verilir;
 * next.config.ts'teki basePath de aynı değeri okur.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

/**
 * public/ altındaki bir dosyanın adresi. next/link ve next/image bunu kendileri yapar;
 * yalnızca düz <a>, <video>, fetch, three.js yükleyicileri gibi yerlerde gerekir.
 */
export const asset = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);
