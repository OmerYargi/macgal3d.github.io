import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // 3D sahne (React Three Fiber): three.js nesneleri (malzeme, kamera, InstancedMesh) React durumunun
    // dışında yaşar ve her karede useFrame içinde doğrudan değiştirilir — R3F'in önerdiği desen budur
    // (bkz. https://r3f.docs.pmnd.rs/advanced/pitfalls). React Compiler'ın "immutability" kuralı bunu
    // React durumu sanıp hata verir; kural yalnızca bu klasörde kapatıldı.
    files: ["src/components/three/**/*.{ts,tsx}"],
    rules: { "react-hooks/immutability": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Claude Code tasarım skill'leri (üçüncü taraf, değiştirilmeden kopyalandı; bkz. docs/SKILLS.md)
    ".claude/**",
  ]),
]);

export default eslintConfig;
