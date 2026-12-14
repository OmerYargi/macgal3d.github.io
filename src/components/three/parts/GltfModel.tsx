"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { asset } from "@/lib/base-path";

/**
 * İleride gerçek ürün modeli takmak için yuva.
 * - Model `public/models/` altına .glb olarak konur ve yolu site.config.ts → world.models içine yazılır.
 * - Modeller Meshopt ile sıkıştırılmalıdır: `npx gltfpack -i model.glb -o model.opt.glb -cc -tc`
 *   (Meshopt çözücüsü three.js içinde gelir; dış sunucuya istek atılmaz.)
 * - Draco tercih edilirse çözücü dosyaları `public/draco/` altına kopyalanıp ikinci parametre asset("/draco/") yapılmalıdır.
 */
export function GltfModel({ url, ...props }: { url: string } & ThreeElements["group"]) {
  const { scene } = useGLTF(asset(url), false, true);
  return (
    <group {...props}>
      <primitive object={scene} />
    </group>
  );
}
