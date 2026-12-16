"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { world, type Vec3 } from "@/content/site.config";
import { asset } from "@/lib/base-path";
import { PALETTE } from "../palette";
import { useQuality } from "../quality";
import { stopIndex } from "../stops";
import { weightOf } from "../useStop";
import { ContactShadow } from "./ContactShadow";
import { FINISH } from "./finish";
import { flatMaterial } from "./shared";

const MODEL = world.models.charts;
const I = stopIndex("reports");

// Model, sahne kurulmadan indirilmeye başlar (ModelMachine ile aynı yol)
if (MODEL) useGLTF.preload(asset(MODEL), false, true);

/* --- Ölçüler (metre; x = zaman, y = değer, z = derinlik; kaidenin üstü y = 0). Blender dosyasıyla aynıdır. --- */
const COLS = 12;
const STEP = 0.35;
const X0 = -2.615;
/** Sıraların derinliği: arkadan öne; öndeki sıra hep daha alçaktır ki arkadakiler görünsün */
const ROWS = [-0.42, 0.1, 0.62] as const;
const ROW_SCALE = [1, 0.66, 0.4] as const;
const BARS = COLS * ROWS.length;
/** Çubuk: dosyadaki boyu (uzatılmadan), yarı eni, en yüksek değerin boyu */
const BAR = { base: 0.1, half: 0.105, max: 2 } as const;
/** Cam yüzey: merkez x, en, derinlik */
const GLASS = { x: -0.69, w: 4.5, d: 2.38 } as const;
/** Disk sütunları: yerleri, tabanı, bir diskin kalınlığı, en çok disk */
const STACKS = [2.08, 2.66].flatMap((x) => [-0.84, -0.28, 0.28, 0.84].map((z) => [x, z] as const));
const DISC = { y: 0.1, h: 0.078, max: 12, drop: 0.7 } as const;
/** Halka gösterge: yeri, yönü ve halkaların yarıçapı */
const GAUGE = { pos: [-2.12, 1.9, -0.86] as Vec3, rot: [-0.1, -0.28, 0] as Vec3, foot: [-2.12, 0, -1.0] as Vec3, radii: [0.6, 0.462, 0.324] } as const;
/** Tarayıcı kemerin iki park yeri; duruş ve geçiş süresi (sn) */
const SCAN = { left: -2.79, right: 1.42, hold: 3.6, sweep: 2.4 } as const;
/** Eğilim çizgisi: derinlik, çubukların üstündeki pay, örnek sayısı (sütun aralığı başına 8), kalınlık */
const TREND = { z: -0.82, lift: 0.2, n: 89, r: 0.011 } as const;

/* --- Temsilî veri (K11: gerçek veri değildir, ekranda rakam gösterilmez) --- */
/** Panelin "Saatlik Satış Dağılımı" grafiğinin biçimi: 24 saatin ikişer saatlik ortalaması, en yükseği 1 */
const DAY = [2.75, 1.2, 0.4, 0.95, 5.75, 8.65, 8.05, 6.75, 1.85, 3.35, 3.45, 3.6].map((v) => v / 8.65);
const hump = (c: number, at: number, width: number) => Math.exp(-(((c - at) / width) ** 2));
/** Üç "filtre": saatlik dağılım, akşam ağırlıklı, güne yayılmış. Kemer her geçişte sıradakine çevirir. */
const SHAPES = [DAY, DAY.map((v, c) => 0.48 * v + 0.5 * hump(c, 9, 1.7)), DAY.map((v, c) => 0.4 * v + 0.45 * hump(c, 6.5, 3.4))];
const LEVELS = SHAPES.map((shape, s) =>
  ROWS.flatMap((_, r) =>
    shape.map((v, c) => Math.max(0.02, v * ROW_SCALE[r] * (r ? 1 + 0.16 * Math.sin(c * 1.7 + r * 2 + s * 1.3) : 1) * (BAR.max - BAR.base))),
  ),
);
const COUNTS = [
  [9, 6, 4, 7, 12, 8, 10, 5],
  [6, 8, 5, 10, 9, 12, 7, 4],
  [11, 5, 7, 4, 8, 9, 12, 6],
];
const FILLS = [
  [0.78, 0.56, 0.34],
  [0.62, 0.71, 0.43],
  [0.86, 0.48, 0.27],
];

const glsl = (n: number) => n.toFixed(4);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (x: number) => x * x * (3 - 2 * x);
const boosted = (c: Color, k: number) => c.clone().multiplyScalar(k);
const colX = (c: number) => X0 + c * STEP;

/** Sıraların rengi: arka = vurgu mavisi, orta = açık mavi, ön = soğuk gri-beyaz */
const TINTS = [PALETTE.primary, PALETTE.primaryOnDark, boosted(PALETTE.line, 1.25)];
// Üst üste 12 disk aynı yerde parlar: güç düşük tutulur ki ışıma (bloom) açıkken beyaza kaçmasın
const DISC_BLUE = boosted(PALETTE.primary, 0.85);
const DISC_LEAD = boosted(PALETTE.primaryOnDark, 0.6);
const NODE = boosted(PALETTE.primaryOnDark, 0.75);
const NODE_LIT = boosted(PALETTE.surface, 1.3);

type Shared = {
  /** Çubukların o anki boyu (cam yüzeydeki yansımanın girdisi) ve dosyadaki boya eklenen pay (örnek niteliği) */
  total: Float32Array;
  extra: Float32Array;
  uTint: { value: Color[] };
  uGlow: { value: number };
  uTime: { value: number };
  /** Kemerin yeri ve ışığının gücü */
  uScan: { value: number };
  uScanOn: { value: number };
};

const BAR_VERTEX = /* glsl */ `
  attribute float aH; attribute float aCol; attribute vec3 aTint;
  varying float vY; varying float vTall; varying float vCol; varying vec3 vTint; varying vec3 vN;`;
/** Üst yarı yukarı taşınır (ölçeklenmez): köşe yuvarlağı ve metal çerçeve her boyda aynı kalır */
const BAR_MOVE = /* glsl */ `
  vec3 transformed = vec3(position);
  transformed.y += step(${glsl(BAR.base / 2)}, position.y) * aH;
  vY = transformed.y; vTall = (aH + ${glsl(BAR.base)}) / ${glsl(BAR.max)}; vCol = aCol; vTint = aTint; vN = normal;`;
const BAR_FRAGMENT = /* glsl */ `
  uniform float uGlow; uniform float uTime; uniform float uScan; uniform float uScanOn;
  varying float vY; varying float vTall; varying float vCol; varying vec3 vTint; varying vec3 vN;
  float scanned() { float d = (${glsl(X0)} + vCol * ${glsl(STEP)} - uScan) * 4.5; return uScanOn * exp(-d * d); }`;

/** Çubuğun parçaları: metal çerçeve (yalnızca taşınır), akrilik gövde (içten ışır), ışıklı kapak */
function barMaterial(kind: "metal" | "body" | "cap", base: MeshStandardMaterial | MeshBasicMaterial, s: Shared) {
  const m = base.clone();
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uGlow: s.uGlow, uTime: s.uTime, uScan: s.uScan, uScanOn: s.uScanOn });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${BAR_VERTEX}`).replace("#include <begin_vertex>", BAR_MOVE);
    if (kind === "metal") return;
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\n${BAR_FRAGMENT}`);
    if (kind === "cap") {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         diffuseColor.rgb = vTint * (0.45 + 0.55 * vTall * uGlow + 0.8 * scanned());`,
      );
      return;
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         float barK = clamp(vY / ${glsl(BAR.max)}, 0.0, 1.0);
         // ince katman çizgileri: boyu okunur kılar
         float barCut = 0.05 - abs(fract(vY / 0.1) - 0.5) * 0.1;
         float barLine = 1.0 - smoothstep(0.002, 0.002 + max(fwidth(vY), 0.0015), barCut);
         diffuseColor.rgb = vTint * mix(0.1, 0.5, barK) * (1.0 - 0.35 * barLine);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         float barSide = mix(1.0, 0.42, abs(vN.x));
         float barTop = vY / (vTall * ${glsl(BAR.max)});
         // tabandan tepeye yükselen ışık dalgası: sütundan sütuna gecikir
         float barWave = (vY - fract(uTime * 0.16 - vCol * 0.045) * 3.4 + 0.5) * 4.5;
         float barPulse = exp(-barWave * barWave);
         float barLit = 0.1 + 0.34 * barK + 0.26 * barTop * barTop + 0.3 * barPulse + 0.75 * scanned();
         totalEmissiveRadiance += vTint * barLit * barSide * (1.0 - 0.45 * barLine) * (0.35 + 0.65 * uGlow);`,
      );
  };
  m.customProgramCacheKey = () => `mv-bar-${kind}`;
  return m;
}

/** Halka dolgusu: tam halkanın yalnızca `uFill` kadarı çizilir (tepeden, saat yönünde) */
function arcMaterial(color: Color, uFill: { value: number }) {
  const m = new MeshStandardMaterial({ color: boosted(color, 0.5), metalness: 0.05, roughness: 0.25, emissive: color, emissiveIntensity: 0.55, envMapIntensity: 1 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uFill = uFill;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vArc;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvArc = position.xy;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vArc;\nuniform float uFill;").replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
       float arcAt = fract(atan(vArc.x, vArc.y) / 6.2831853 + 1.0);
       if (arcAt > uFill) discard;
       totalEmissiveRadiance *= 0.35 + 0.95 * arcAt / max(uFill, 0.001);`,
    );
  };
  m.customProgramCacheKey = () => "mv-arc";
  return m;
}

/**
 * Siyah cam yüzey. İkinci bir çizim geçişi yoktur: her piksel için bakış ışını camdan yansıtılır ve üç sıradaki
 * çubuklarla kesişimi doğrudan hesaplanır (K23'teki yöntem, üç sıraya genişletildi). Diskler, gösterge ve kemer yansımaz.
 */
function glassMaterial(s: Shared, uCam: { value: Vector3 }) {
  return new ShaderMaterial({
    fog: true,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uH: { value: s.total },
      uCam,
      uTint: s.uTint,
      uGlow: s.uGlow,
      uScan: s.uScan,
      uScanOn: s.uScanOn,
      uBase: { value: PALETTE.ink },
      uSky: { value: PALETTE.sky },
      uLine: { value: PALETTE.line },
      uBlue: { value: PALETTE.primary },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      varying vec3 vP;
      void main() {
        vP = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uH[${BARS}];
      uniform vec3 uTint[${ROWS.length}];
      uniform vec3 uCam; uniform vec3 uBase; uniform vec3 uSky; uniform vec3 uLine; uniform vec3 uBlue;
      uniform float uGlow; uniform float uScan; uniform float uScanOn;
      varying vec3 vP;
      float gridLine(float c) { return 1.0 - min(abs(fract(c - 0.5) - 0.5) / fwidth(c), 1.0); }
      void main() {
        vec3 ro = vec3(vP.x, 0.0, vP.z);
        vec3 view = normalize(ro - uCam);
        vec3 rd = vec3(view.x, -view.y, view.z) + 1e-5;
        vec3 inv = 1.0 / rd;
        float u = (vP.x - ${glsl(X0)}) / ${glsl(STEP)};
        int near = int(floor(u + 0.5));

        vec3 spill = vec3(0.0);
        vec3 refl = vec3(0.0);
        float tHit = 1e9;
        for (int r = 0; r < ${ROWS.length}; r++) {
          float z = r == 0 ? ${glsl(ROWS[0])} : r == 1 ? ${glsl(ROWS[1])} : ${glsl(ROWS[2])};
          // tabandan cama sızan ışık
          for (int j = -1; j <= 1; j++) {
            int i = near + j;
            if (i < 0 || i >= ${COLS}) continue;
            vec2 q = abs(ro.xz - vec2(${glsl(X0)} + float(i) * ${glsl(STEP)}, z)) - ${glsl(BAR.half)};
            spill += uTint[r] * (0.2 + 0.8 * uH[r * ${COLS} + i] / ${glsl(BAR.max)}) * exp(-length(max(q, 0.0)) * 8.0);
          }
          // yansıma: ışının bu sıradan geçerken taradığı x aralığındaki çubuklar
          float tA = (z - ${glsl(BAR.half)} - ro.z) * inv.z;
          float tB = (z + ${glsl(BAR.half)} - ro.z) * inv.z;
          float tIn = max(min(tA, tB), 0.0);
          float tOut = min(max(tA, tB), ${glsl(BAR.max)} * inv.y);
          if (tIn >= tOut) continue;
          float xa = ro.x + rd.x * tIn;
          float xb = ro.x + rd.x * tOut;
          int first = max(int(ceil((min(xa, xb) - ${glsl(BAR.half)} - ${glsl(X0)}) / ${glsl(STEP)})), 0);
          int last = min(int(floor((max(xa, xb) + ${glsl(BAR.half)} - ${glsl(X0)}) / ${glsl(STEP)})), ${COLS - 1});
          for (int i = first; i <= last; i++) {
            float h = uH[r * ${COLS} + i];
            vec3 n = inv * (ro - vec3(${glsl(X0)} + float(i) * ${glsl(STEP)}, h * 0.5, z));
            vec3 k = abs(inv) * vec3(${glsl(BAR.half)}, h * 0.5, ${glsl(BAR.half)});
            vec3 t1 = -n - k;
            vec3 t2 = -n + k;
            float tN = max(max(t1.x, t1.y), t1.z);
            float tF = min(min(t2.x, t2.y), t2.z);
            if (tN < tF && tN > 0.0 && tN < tHit) {
              tHit = tN;
              float y = rd.y * tN;
              refl = uTint[r] * (0.22 + 0.5 * y / h) * mix(1.0, 0.5, step(t1.z, t1.x)) * exp(-y * 1.9);
            }
          }
        }

        float fres = pow(1.0 - max(-view.y, 0.0), 5.0);
        vec3 col = uBase * 0.8 + uSky * (0.012 + 0.3 * fres);
        float inField = step(-0.5, u) * step(u, ${glsl(COLS - 0.5)}) * step(-0.69, vP.z) * step(vP.z, 0.97);
        col += uLine * inField * 0.07 * max(gridLine(u + 0.5), gridLine((vP.z - 0.36) / 0.52));
        col += spill * 0.07 * (0.3 + 0.7 * uGlow);
        col += uBlue * exp(-(vP.z + ${glsl(GLASS.d / 2)}) * 3.0) * 0.14;
        col += refl * 0.42 * (0.3 + 0.7 * uGlow);
        float d = (vP.x - uScan) * 7.0;
        col += uBlue * uScanOn * inField * (0.5 * exp(-d * d) + 0.9 * exp(-d * d * 40.0));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

/** Eğilim: her karede yeniden yazılan ince tüp (beşgen kesit) ve altını dolduran saydam levha */
function trendGeometry() {
  const { n } = TREND;
  const tube = new BufferGeometry();
  tube.setAttribute("position", new BufferAttribute(new Float32Array(n * 5 * 3), 3).setUsage(DynamicDrawUsage));
  const ti: number[] = [];
  for (let j = 0; j < n - 1; j++)
    for (let k = 0; k < 5; k++) {
      const a = j * 5 + k;
      const b = j * 5 + ((k + 1) % 5);
      ti.push(a, b, a + 5, b, b + 5, a + 5);
    }
  tube.setIndex(ti);
  const sheet = new BufferGeometry();
  sheet.setAttribute("position", new BufferAttribute(new Float32Array(n * 2 * 3), 3).setUsage(DynamicDrawUsage));
  const colors = new Float32Array(n * 2 * 4);
  const c = PALETTE.primary;
  const si: number[] = [];
  for (let j = 0; j < n; j++) {
    const edge = Math.min(1, (Math.min(j, n - 1 - j) / (n - 1)) * 10);
    colors.set([c.r, c.g, c.b, 0, c.r, c.g, c.b, 0.34 * edge], j * 8);
    if (j < n - 1) si.push(j * 2, j * 2 + 2, j * 2 + 1, j * 2 + 1, j * 2 + 2, j * 2 + 3);
  }
  sheet.setAttribute("color", new BufferAttribute(colors, 4));
  sheet.setIndex(si);
  return { tube, sheet };
}

type Part = { mesh: InstancedMesh; name: string };

/**
 * Raporlama durağının grafikleri (Blender → public/models/rapor.opt.glb, K31). Metindeki üç filtrenin karşılığı:
 * - tarih: 12 sütun × 3 sıra ışıklı çubuk, arkasında eğilim çizgisi,
 * - cihaz: üst üste binen disklerden sekiz sütun,
 * - ödeme yöntemi: iç içe üç halkalı gösterge.
 * Işıklı bir kemer çubukların üstünden geçer; geçtiği sütun yeni "filtrenin" değerine yaylanır, diskler ve
 * halkalar da ardından güncellenir. "Hareketi azalt" modunda grafik ilk hâliyle sabit durur.
 */
export function ModelCharts({ url }: { url: string }) {
  const { scene } = useGLTF(asset(url), false, true);
  const { reduced } = useQuality();
  const anchor = world.anchors.chart;
  const face = useRef<Group>(null);

  const kit = useMemo(() => {
    const shared: Shared = {
      total: new Float32Array(BARS).fill(BAR.base),
      extra: new Float32Array(BARS),
      uTint: { value: TINTS },
      uGlow: { value: 0 },
      uTime: { value: 0 },
      uScan: { value: SCAN.right },
      uScanOn: { value: 0 },
    };
    const uCam = { value: new Vector3(0, 5, 10) };
    const fills = GAUGE.radii.map(() => ({ value: 0 }));
    const made = new Map<string, MeshStandardMaterial>();
    const LIGHTS: Record<string, MeshBasicMaterial> = {
      Isik: flatMaterial(PALETTE.primary, 1, 1.25),
      Isik_Acik: flatMaterial(PALETTE.primaryOnDark, 1, 0.8),
      Cizgi: flatMaterial(PALETTE.line, 0.2),
      // rengi örnekten (instanceColor) gelir
      Disk_Isik: new MeshBasicMaterial({ toneMapped: false }),
      Dugum_Isik: new MeshBasicMaterial({ toneMapped: false }),
      Kapak: new MeshBasicMaterial({ toneMapped: false }),
    };
    const material = (mesh: Mesh) => {
      const name = (mesh.material as Material).name;
      if (LIGHTS[name]) return LIGHTS[name];
      const shaded = !!mesh.geometry.attributes.color; // sıkıştırma, gölgesi olmayan parçada köşe rengini atar
      const key = `${name}:${shaded}`;
      let mat = made.get(key);
      if (!mat) {
        const f = FINISH[name] ?? FINISH.Panel;
        mat = new MeshStandardMaterial({
          color: f.color,
          metalness: f.metal,
          roughness: f.rough,
          envMapIntensity: f.env,
          emissive: boosted(f.color, f.glow),
          vertexColors: shaded,
        });
        made.set(key, mat);
      }
      return mat;
    };

    const root = scene.clone(true);
    const meshesOf = (name: string) => {
      const out: Mesh[] = [];
      root.getObjectByName(name)?.traverse((o) => {
        if ((o as Mesh).isMesh) out.push(o as Mesh);
      });
      return out;
    };
    /** Dosyadaki düğüm, olduğu gibi */
    const single = (name: string) => {
      const g = new Group();
      for (const m of meshesOf(name)) g.add(new Mesh(m.geometry, material(m)));
      return g;
    };
    /** Aynı düğüm `n` kez (malzeme başına tek çizim) */
    const instanced = (name: string, n: number): Part[] =>
      meshesOf(name).map((m) => {
        const mesh = new InstancedMesh(m.geometry, material(m), n);
        mesh.frustumCulled = false;
        return { mesh, name: (m.material as Material).name };
      });

    // Çubuklar: yerleri sabit, boyları örnek niteliğinde
    const aH = new InstancedBufferAttribute(shared.extra, 1).setUsage(DynamicDrawUsage);
    const tint = new Float32Array(BARS * 3);
    const col = new Float32Array(BARS);
    for (let i = 0; i < BARS; i++) {
      TINTS[Math.floor(i / COLS)].toArray(tint, i * 3);
      col[i] = i % COLS;
    }
    const aTint = new InstancedBufferAttribute(tint, 3);
    const aCol = new InstancedBufferAttribute(col, 1);
    const body = new MeshStandardMaterial({ metalness: 0.05, roughness: 0.16, envMapIntensity: 1.2 });
    const M = new Matrix4();
    const bars = meshesOf("Cubuk").map((m) => {
      const name = (m.material as Material).name;
      const geometry = m.geometry.clone();
      geometry.setAttribute("aH", aH);
      geometry.setAttribute("aTint", aTint);
      geometry.setAttribute("aCol", aCol);
      const kind = name === "Akrilik" ? "body" : name === "Kapak" ? "cap" : "metal";
      const mesh = new InstancedMesh(geometry, barMaterial(kind, kind === "body" ? body : material(m), shared), BARS);
      mesh.frustumCulled = false;
      for (let i = 0; i < BARS; i++) mesh.setMatrixAt(i, M.makeTranslation(colX(i % COLS), 0, ROWS[Math.floor(i / COLS)]));
      return mesh;
    });

    const gauge = new Group();
    gauge.position.set(...GAUGE.pos);
    gauge.rotation.set(...GAUGE.rot);
    const bezel = single("Gosterge_Cetvel");
    const tips = GAUGE.radii.map(() => {
      const tip = single("Yay_Uc");
      for (const o of tip.children as Mesh[]) if (o.material === LIGHTS.Dugum_Isik) o.material = LIGHTS.Isik_Acik;
      return tip;
    });
    gauge.add(single("Gosterge"), bezel, ...tips);
    GAUGE.radii.forEach((_, i) => {
      for (const m of meshesOf(`Yay_${i + 1}`)) gauge.add(new Mesh(m.geometry, arcMaterial(TINTS[i], fills[i])));
    });
    const foot = single("Gosterge_Ayak");
    foot.position.set(...GAUGE.foot);

    // Kemer ve ışık perdesi (kemer dururken görünmez)
    const scanner = single("Tarayici");
    const veil = new PlaneGeometry(1.6, 2.12).rotateY(Math.PI / 2).translate(0, 1.14, 0.14);
    const veilColors = [0.55, 0.55, 0.2, 0.2].flatMap((k) => boosted(PALETTE.primary, k).toArray());
    veil.setAttribute("color", new BufferAttribute(new Float32Array(veilColors), 3));
    const curtain = new Mesh(
      veil,
      new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false }),
    );
    scanner.add(curtain);

    const discs = instanced("Disk", STACKS.length * DISC.max);
    for (const d of discs) {
      if (d.name !== "Krom") continue;
      const rim = (d.mesh.material as MeshStandardMaterial).clone();
      rim.color.copy(PALETTE.steel);
      rim.envMapIntensity = 1.1;
      d.mesh.material = rim;
    }
    const nodes = instanced("Dugum", COLS);
    const trend = trendGeometry();
    const trendTube = new Mesh(trend.tube, flatMaterial(PALETTE.primaryOnDark, 0.95, 1.1));
    const trendSheet = new Mesh(trend.sheet, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }));
    trendTube.frustumCulled = trendSheet.frustumCulled = false;
    trendSheet.renderOrder = 1;

    const glass = new Mesh(new PlaneGeometry(GLASS.w, GLASS.d).rotateX(-Math.PI / 2).translate(GLASS.x, 0, 0), glassMaterial(shared, uCam));
    const moving = [...discs, ...nodes];
    const instances = [...bars, ...moving.map((p) => p.mesh)];
    const parts: Object3D[] = [single("Kaide"), single("Kafes"), glass, foot, gauge, scanner, trendTube, trendSheet, ...instances];
    /** Bu bileşenin ürettiği (dosyadan gelmeyen) geometriler */
    const own = [veil, trend.tube, trend.sheet, glass.geometry, ...bars.map((b) => b.geometry)];
    return { shared, uCam, fills, aH, gauge, foot, bezel, tips, scanner, curtain, discs, nodes, moving, trend, parts, instances, own };
  }, [scene]);

  /** Canlandırma durumu: kemerin saati, sütunların filtresi, çubuk ve disk yayları */
  const live = useMemo(
    () => ({
      clock: 0,
      pass: 0,
      scene: 0,
      column: new Uint8Array(COLS),
      level: Float32Array.from(LEVELS[0]),
      speed: new Float32Array(BARS),
      disc: new Float32Array(STACKS.length * DISC.max),
      fill: [0, 0, 0],
      curve: new Float32Array(TREND.n),
      M: new Matrix4(),
      q: new Quaternion(),
      v: new Vector3(),
      s: new Vector3(),
      c: new Color(),
      up: new Vector3(0, 1, 0),
    }),
    [],
  );

  useEffect(
    () => () => {
      for (const mesh of kit.instances) mesh.dispose();
      for (const geometry of kit.own) geometry.dispose();
    },
    [kit],
  );

  useFrame((state, delta) => {
    const w = weightOf(I, 1.2);
    const near = ease(weightOf(I, 1));
    const dt = Math.min(delta, 1 / 30);
    const { shared } = kit;
    const L = live;
    shared.uGlow.value = near;
    if (!reduced) shared.uTime.value += dt;
    if (face.current) {
      // komşu durakların kadrajına taşmasın: kamera yola çıkınca yerinde büyür (StockStop ile aynı yol)
      face.current.scale.setScalar(Math.max(0.001, Math.min(1, weightOf(I, 1) * 4)));
      face.current.worldToLocal(kit.uCam.value.copy(state.camera.position));
    }

    // Kemer: bir uçta bekler, öbür uca geçer. Bekleme saati yalnızca kamera duraktayken işler; başlamış geçiş yarıda kalmaz.
    if (!reduced && (near > 0.98 || L.clock > SCAN.hold)) L.clock += dt;
    const going = clamp01((L.clock - SCAN.hold) / SCAN.sweep);
    const toLeft = L.pass % 2 === 0;
    const [from, to] = toLeft ? [SCAN.right, SCAN.left] : [SCAN.left, SCAN.right];
    const x = from + (to - from) * ease(going);
    const next = (L.scene + 1) % LEVELS.length;
    /** Disk ve halkalar geçişin ortasında yeni değere döner */
    const shown = going > 0.5 ? next : L.scene;
    if (going > 0) for (let c = 0; c < COLS; c++) if (toLeft ? x < colX(c) : x > colX(c)) L.column[c] = next;
    if (going >= 1) {
      L.scene = next;
      L.pass += 1;
      L.clock = 0;
      L.column.fill(next);
    }
    const light = Math.sqrt(Math.max(0, Math.sin(Math.PI * going)));
    shared.uScan.value = x;
    shared.uScanOn.value = light;
    kit.scanner.position.x = x;
    kit.scanner.scale.y = Math.max(0.001, near);
    kit.curtain.material.opacity = light;
    kit.curtain.visible = light > 0.01;

    // Çubuklar: yeni değere hafifçe yaylanır; durağa gelirken soldan sağa yükselir
    for (let i = 0; i < BARS; i++) {
      const c = i % COLS;
      L.speed[i] += ((LEVELS[L.column[c]][i] - L.level[i]) * 70 - L.speed[i] * 11) * dt;
      L.level[i] = Math.min(BAR.max - BAR.base, Math.max(0.01, L.level[i] + L.speed[i] * dt));
      const rise = 1 - (1 - clamp01(w * 1.6 - (c / COLS) * 0.45 - Math.floor(i / COLS) * 0.05)) ** 3;
      shared.extra[i] = L.level[i] * rise;
      shared.total[i] = shared.extra[i] + BAR.base;
    }
    kit.aH.needsUpdate = true;

    // Eğilim çizgisi: arka sıranın tepelerinden geçen yumuşak eğri (Catmull-Rom)
    const h = (c: number) => shared.total[Math.min(COLS - 1, Math.max(0, c))];
    const tube = kit.trend.tube.attributes.position as BufferAttribute;
    const sheet = kit.trend.sheet.attributes.position as BufferAttribute;
    const run = ((COLS - 1) * STEP) / (TREND.n - 1);
    for (let j = 0; j < TREND.n; j++) {
      const t = (j / (TREND.n - 1)) * (COLS - 1);
      const k = Math.min(COLS - 2, Math.floor(t));
      const f = t - k;
      const [a, b, c, d] = [h(k - 1), h(k), h(k + 1), h(k + 2)];
      L.curve[j] = Math.max(0.04, b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))) + TREND.lift * near;
    }
    for (let j = 0; j < TREND.n; j++) {
      const px = X0 + j * run;
      const slope = (L.curve[Math.min(TREND.n - 1, j + 1)] - L.curve[Math.max(0, j - 1)]) / 2;
      const len = Math.hypot(slope, run);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const out = Math.cos(a) * TREND.r;
        tube.setXYZ(j * 5 + k, px - (slope / len) * out, L.curve[j] + (run / len) * out, TREND.z + Math.sin(a) * TREND.r);
      }
      sheet.setXYZ(j * 2, px, 0.01, TREND.z);
      sheet.setXYZ(j * 2 + 1, px, L.curve[j], TREND.z);
    }
    tube.needsUpdate = sheet.needsUpdate = true;
    // düğümler: çizgi boyunca gezen bir ışık sırayla yakar
    const runner = reduced ? -9 : ((shared.uTime.value * 0.22) % 1) * (COLS + 5) - 2;
    for (let c = 0; c < COLS; c++) {
      const lit = Math.exp(-((c - runner) ** 2) * 0.9);
      L.v.set(colX(c), L.curve[(c * (TREND.n - 1)) / (COLS - 1)], TREND.z);
      L.s.setScalar(0.036 * (1 + 0.45 * lit) * Math.max(0.001, near));
      L.M.compose(L.v, L.q.identity(), L.s);
      L.c.copy(NODE).lerp(NODE_LIT, lit);
      for (const p of kit.nodes) {
        p.mesh.setMatrixAt(c, L.M);
        if (p.name === "Dugum_Isik") p.mesh.setColorAt(c, L.c);
      }
    }

    // Diskler: eklenen disk yukarıdan sırayla yerine iner, eksilen yukarı kalkıp kaybolur
    STACKS.forEach(([sx, sz], s) => {
      const count = near > 0.35 ? COUNTS[shown][s] : 0;
      const lead = COUNTS[shown][s] === DISC.max;
      for (let j = 0; j < DISC.max; j++) {
        const i = s * DISC.max + j;
        const on = j < count;
        const free = on ? j === 0 || L.disc[i - 1] > 0.3 : j === DISC.max - 1 || L.disc[i + 1] < 0.6;
        if (reduced) L.disc[i] = on ? 1 : 0;
        else if (free) L.disc[i] = clamp01(L.disc[i] + (on ? dt : -dt) * 3.4);
        const p = L.disc[i];
        L.v.set(sx, DISC.y + j * DISC.h + (1 - p) ** 2 * DISC.drop, sz);
        L.q.setFromAxisAngle(L.up, j * 0.4 + s + (1 - p) * 1.6);
        L.s.setScalar(p <= 0 ? 0.0001 : Math.min(1, p * 3));
        L.M.compose(L.v, L.q, L.s);
        L.c.copy(lead ? DISC_LEAD : DISC_BLUE).multiplyScalar(0.55 + (0.45 * (j + 1)) / DISC.max + (p < 1 ? 0.7 * p : 0));
        for (const d of kit.discs) {
          d.mesh.setMatrixAt(i, L.M);
          if (d.name === "Disk_Isik") d.mesh.setColorAt(i, L.c);
        }
      }
    });
    for (const { mesh } of kit.moving) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Halka gösterge: önceki duraktan bakınca kadraj kenarında yarım görünmesin diye yaklaştıkça büyür
    kit.gauge.scale.setScalar(Math.max(0.001, near));
    kit.foot.scale.y = Math.max(0.001, near);
    if (!reduced) kit.bezel.rotation.z -= dt * 0.12;
    GAUGE.radii.forEach((r, i) => {
      const goal = FILLS[shown][i] * near;
      L.fill[i] = reduced ? goal : L.fill[i] + (goal - L.fill[i]) * (1 - Math.exp(-dt * 2.6));
      kit.fills[i].value = L.fill[i];
      const a = L.fill[i] * Math.PI * 2;
      kit.tips[i].position.set(Math.sin(a) * r, Math.cos(a) * r, 0);
    });
  });

  return (
    <group position={[...anchor]}>
      {/* yön: site.config.ts → world.facing.chart (kameraya dörtte üç açı) */}
      <group ref={face} rotation-y={world.facing.chart}>
        {kit.parts.map((o) => (
          <primitive key={o.uuid} object={o} />
        ))}
        <ContactShadow size={[9, 6]} opacity={0.3} position={[0, -anchor[1] + 0.004, 0]} />
      </group>
    </group>
  );
}
