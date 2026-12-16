"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  DynamicDrawUsage,
  ExtrudeGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  Shape,
  UniformsLib,
  UniformsUtils,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { world, type Vec3 } from "@/content/site.config";
import { FlowLine } from "../parts/FlowLine";
import { ContactShadow } from "../parts/ContactShadow";
import { flatMaterial } from "../parts/shared";
import { HEX, PALETTE } from "../palette";
import { stopIndex } from "../stops";
import { useStopGroup, weightOf } from "../useStop";
import { useQuality } from "../quality";

const I = stopIndex("reports");

/**
 * Saatlik satış dağılımının BİÇİMİ (00:00–23:00). MOBVEND panelindeki "Saatlik Satış Dağılımı"
 * grafiğinin göreli şekli kullanıldı; değerler normalize edilmiştir ve ekranda rakam gösterilmez.
 */
const HOURLY = [3, 2.5, 1.2, 1.2, 0.3, 0.5, 0.5, 1.4, 5, 6.5, 7.3, 10, 7.8, 8.3, 7.3, 6.2, 2, 1.7, 2.5, 4.2, 3, 3.9, 5.7, 1.5];
const N = HOURLY.length;
const PEAK = Math.max(...HOURLY);

/* --- Ölçüler (metre; grafiğin kendi ekseninde: x = saat, y = değer, z = derinlik, kaidenin üstü y = 0) --- */
/** En yüksek sütun */
const MAX_H = 2.0;
/** Sütun aralığı ve sütunun eni · derinliği · sıradaki yeri · köşe yarıçapı */
const STEP = 0.2;
const BAR = { w: 0.122, d: 0.24, z: 0.2, r: 0.02 } as const;
/** Sütunun yükselmeden önceki boyu (köşe yuvarlağı bozulmasın diye en az 2 × r) */
const BASE = 0.06;
/** Cam yüzey (en · derinlik) ve çevresindeki metal çerçevenin payı */
const TOP = { w: 6.0, d: 2.5, rim: 0.07 } as const;
/** Cam üzerindeki ölçek alanı: arka kenar · ön kenar · yan kenarlar */
const FIELD = { back: -0.85, front: 0.95, side: (N / 2) * STEP } as const;
/** Eğilim levhasının (alan grafiği) derinlikteki yeri */
const RIBBON_Z = -0.32;

const XS = HOURLY.map((_, i) => (i - (N - 1) / 2) * STEP);
const HEIGHTS = HOURLY.map((v) => Math.max(BASE, (v / PEAK) * MAX_H));

/** Eğilim eğrisi: saatlik değerlerin yumuşatılmış zarfı, sütunların biraz üstünde */
const TREND: readonly Vec3[] = (() => {
  const at = (i: number) => HEIGHTS[Math.min(N - 1, Math.max(0, i))];
  const pts = HEIGHTS.map((_, i) => new Vector3(XS[i], (at(i - 1) + 2 * at(i) + at(i + 1)) / 4, 0));
  pts.unshift(new Vector3(-FIELD.side, pts[0].y, 0));
  pts.push(new Vector3(FIELD.side, pts[pts.length - 1].y, 0));
  return new CatmullRomCurve3(pts, false, "centripetal").getPoints(120).map((p) => [p.x, p.y * 1.06 + 0.16, 0] as Vec3);
})();

/** Halka grafik dilimleri (oran, tür) — temsilî: başarılı / iade / hatalı */
const DONUT = [
  { share: 0.86, kind: "primary" },
  { share: 0.09, kind: "steel" },
  { share: 0.05, kind: "alert" },
] as const;
const RING = { inner: 0.3, outer: 0.5, depth: 0.15, gap: 0.035, pos: [-1.55, 1.62, -0.3] as Vec3 } as const;

const glsl = (n: number) => n.toFixed(4);

/** Sütunların ve yansımalarının ortak renk geçişi: tabanda koyu, yükseldikçe vurgu mavisi, tepede buz mavisi */
const RAMP = /* glsl */ `
  uniform vec3 uLow; uniform vec3 uMid; uniform vec3 uHigh;
  vec3 ramp(float k) {
    vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.5, k));
    return mix(c, uHigh, smoothstep(0.5, 1.0, k));
  }`;

type Shared = {
  /** Sütun yükseklikleri: hem sütunların örnek niteliği hem cam yüzeydeki yansımanın girdisi */
  heights: Float32Array;
  uLow: { value: typeof PALETTE.primary };
  uMid: { value: typeof PALETTE.primary };
  uHigh: { value: typeof PALETTE.primary };
  /** Varış ışıması (0–1): kamera durağa geldikçe sütunların içi ve yansıması aydınlanır */
  uGlow: { value: number };
};

/**
 * Sütun malzemesi: parlak, kenarları yuvarlatılmış "akrilik" blok.
 * - Geometri tek bir kısa bloktur; yükseklik köşe gölgelendiricisinde yalnızca üst yarının yukarı
 *   taşınmasıyla verilir (ölçekleme yapılmaz) → köşe yuvarlağı her boyda aynı kalır.
 * - Renk yüksekliğe göre değişir (RAMP); blok içeriden ışır, üst yüzü ışıklı bir kapaktır.
 */
function barMaterial(s: Shared) {
  const m = new MeshStandardMaterial({ metalness: 0.05, roughness: 0.2, envMapIntensity: 1.1 });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uLow: s.uLow, uMid: s.uMid, uHigh: s.uHigh, uGlow: s.uGlow, uCap: { value: PALETTE.surface } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aH;\nvarying float vBarY;\nvarying float vBarH;\nvarying vec3 vBarN;")
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = vec3(position);
         transformed.y += ${glsl(BASE / 2)} + step(0.0, position.y) * max(aH - ${glsl(BASE)}, 0.0);
         vBarY = transformed.y;
         vBarH = aH;
         vBarN = normal;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${RAMP}\nuniform float uGlow;\nuniform vec3 uCap;\nvarying float vBarY;\nvarying float vBarH;\nvarying vec3 vBarN;`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
         float barK = clamp(vBarY / ${glsl(MAX_H)}, 0.0, 1.0);
         vec3 barC = ramp(barK);
         diffuseColor.rgb = barC;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         // iç ışık: ön/arka yüzde güçlü, yan yüzde zayıf (yüzler ayrışır); üst yüz ışıklı kapak, sütun yükseldikçe parlar
         float barCap = smoothstep(0.55, 0.95, vBarN.y);
         float barSide = mix(1.0, 0.36, abs(vBarN.x));
         float barTall = clamp(vBarH / ${glsl(MAX_H)}, 0.0, 1.0);
         vec3 barLit = barC * (0.12 + 0.62 * barK * barK) * barSide + mix(barC, uCap, 0.72) * barCap * (0.28 + 1.2 * barTall);
         totalEmissiveRadiance += barLit * (0.35 + 0.65 * uGlow);`,
      );
  };
  m.customProgramCacheKey = () => "mv-chart-bar";
  return m;
}

/**
 * Kaidenin üstü: siyah cam. Gerçek bir yansıma geçişi (ikinci çizim) yoktur; her piksel için bakış ışını
 * camdan yansıtılır ve 24 sütunla kesişimi doğrudan hesaplanır (ışın–kutu). Sonuç: sütunların cama düşen,
 * yükseldikçe sönen yansıması, tabanlarından cama sızan ışık ve cama kazınmış ölçek çizgileri.
 * Tümü tek bir düzlemin gölgelendiricisidir (1 çizim çağrısı, doku yok). Yalnızca sütunlar yansır;
 * halka grafik, eğilim levhası ve ölçek çizgileri yansımaz (bilinçli sadeleştirme).
 */
function floorMaterial(s: Shared, uCam: { value: Vector3 }) {
  return new ShaderMaterial({
    fog: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uH: { value: s.heights },
      uCam,
      uLow: s.uLow,
      uMid: s.uMid,
      uHigh: s.uHigh,
      uGlow: s.uGlow,
      uBase: { value: PALETTE.ink },
      uSky: { value: PALETTE.sky },
      uLine: { value: PALETTE.line },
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
      ${RAMP}
      uniform float uH[${N}];
      uniform vec3 uCam; uniform vec3 uBase; uniform vec3 uSky; uniform vec3 uLine;
      uniform float uGlow;
      varying vec3 vP;

      // tam sayı değerlerinde, kalınlığı ekran pikseliyle sabit çizgi
      float gridLine(float c, float w) {
        float d = abs(fract(c - 0.5) - 0.5) / fwidth(c);
        return 1.0 - min(d / w, 1.0);
      }

      void main() {
        vec3 ro = vec3(vP.x, 0.0, vP.z);
        vec3 view = normalize(ro - uCam);
        vec3 rd = vec3(view.x, -view.y, view.z) + 1e-5;
        vec3 inv = 1.0 / rd;

        // Sütunlar tek sıradır: her piksel 24 sütunun hepsine değil, yalnızca ilgili olabileceklere bakar.
        float uBar = vP.x / ${glsl(STEP)} + ${glsl((N - 1) / 2)}; // kesirli sütun sırası (tam sayı = sütun merkezi)

        // tabandan cama sızan ışık: sütunun ayak izine uzaklıkla söner → yalnızca en yakın 7 sütun
        float spill = 0.0;
        if (abs(vP.z - ${glsl(BAR.z)}) < ${glsl(BAR.d / 2 + 0.75)}) {
          int near = int(floor(uBar + 0.5));
          for (int j = -3; j <= 3; j++) {
            int i = near + j;
            if (i < 0 || i >= ${N}) continue;
            float cx = (float(i) - ${glsl((N - 1) / 2)}) * ${glsl(STEP)};
            vec2 q = abs(ro.xz - vec2(cx, ${glsl(BAR.z)})) - vec2(${glsl(BAR.w / 2)}, ${glsl(BAR.d / 2)});
            spill += (0.25 + 0.75 * uH[i] / ${glsl(MAX_H)}) * exp(-length(max(q, 0.0)) * 6.5);
          }
        }

        // yansıma: ışın sıranın derinlik aralığından geçerken (ve en yüksek sütunun altındayken) hangi x aralığını
        // taradıysa yalnızca o sütunlarla ışın–kutu kesişimi denenir (çoğu pikselde 1–2 sütun)
        float tHit = 1e9;
        float sideHit = 0.0;
        float tA = (${glsl(BAR.z - BAR.d / 2)} - ro.z) * inv.z;
        float tB = (${glsl(BAR.z + BAR.d / 2)} - ro.z) * inv.z;
        float tIn = max(min(tA, tB), 0.0);
        float tOut = min(max(tA, tB), ${glsl(MAX_H)} * inv.y);
        if (tIn < tOut) {
          float xa = ro.x + rd.x * tIn;
          float xb = ro.x + rd.x * tOut;
          int first = max(int(ceil((min(xa, xb) - ${glsl(BAR.w / 2)}) / ${glsl(STEP)} + ${glsl((N - 1) / 2)})), 0);
          int last = min(int(floor((max(xa, xb) + ${glsl(BAR.w / 2)}) / ${glsl(STEP)} + ${glsl((N - 1) / 2)})), ${N - 1});
          for (int i = first; i <= last; i++) {
            float h = uH[i];
            float cx = (float(i) - ${glsl((N - 1) / 2)}) * ${glsl(STEP)};
            vec3 n = inv * (ro - vec3(cx, h * 0.5, ${glsl(BAR.z)}));
            vec3 k = abs(inv) * vec3(${glsl(BAR.w / 2)}, h * 0.5, ${glsl(BAR.d / 2)});
            vec3 t1 = -n - k;
            vec3 t2 = -n + k;
            float tN = max(max(t1.x, t1.y), t1.z);
            float tF = min(min(t2.x, t2.y), t2.z);
            if (tN < tF && tN > 0.0 && tN < tHit) {
              tHit = tN;
              sideHit = step(t1.z, t1.x);
            }
          }
        }

        // cam: koyu taban + bakış açısına bağlı soluk gök yansıması (Fresnel)
        float fres = pow(1.0 - max(-view.y, 0.0), 5.0);
        float away = smoothstep(${glsl(TOP.d / 2)}, ${glsl(-TOP.d / 2)}, vP.z);
        vec3 col = uBase * 0.9 + uSky * (0.012 + 0.3 * fres + 0.045 * away * away);

        // ölçek: 6 saatlik bölmeler, derinlik çizgileri, her saat için kısa bir işaret
        float u = uBar;
        float inField = step(abs(vP.x), ${glsl(FIELD.side + 0.01)}) * step(${glsl(FIELD.back - 0.01)}, vP.z) * step(vP.z, ${glsl(FIELD.front + 0.01)});
        float gx = gridLine((u + 0.5) / 6.0, 1.0);
        float gz = gridLine((vP.z - ${glsl(FIELD.back)}) / ${glsl((FIELD.front - FIELD.back) / 5)}, 1.0);
        float major = step(abs(fract(u / 6.0 + 0.5) - 0.5) * 6.0, 0.25);
        float tz = vP.z - ${glsl(BAR.z + BAR.d / 2 + 0.05)};
        float tick = gridLine(u, 1.1) * step(0.0, tz) * step(tz, mix(0.05, 0.11, major)) * step(-0.5, u) * step(u, ${glsl(N - 0.5)});
        col += uLine * (max(gx, gz) * 0.085 * inField + tick * 0.34);

        // cama vuran ışık: sütunların tabanından ve kaidenin arkasından geçen veri hattından (parts/DataRail)
        col += uMid * spill * 0.05 * uGlow;
        col += uMid * exp(-(vP.z + ${glsl(TOP.d / 2)}) * 3.0) * 0.17;

        // sütunların yansıması
        if (tHit < 1e8) {
          float y = rd.y * tHit;
          float k = clamp(y / ${glsl(MAX_H)}, 0.0, 1.0);
          vec3 refl = ramp(k) * (0.2 + 0.62 * k * k + mix(0.5, 0.26, sideHit));
          col += refl * exp(-y * 1.7) * 0.5 * (0.3 + 0.7 * uGlow);
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

/** Arka ve yan ölçek çizgileri (3B grafiğin "kafesi"): tek geometri, tek çizim çağrısı */
function cageGeometry() {
  const t = 0.006;
  const x = FIELD.side + 0.22;
  const zFront = BAR.z + BAR.d / 2 + 0.18;
  const depth = zFront - FIELD.back;
  const parts: BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, px: number, py: number, pz: number) => parts.push(new BoxGeometry(w, h, d).translate(px, py, pz));
  for (const k of [0.25, 0.5, 0.75, 1]) {
    box(x * 2, t, t, 0, k * MAX_H, FIELD.back); // arka duvar
    box(t, t, depth, x, k * MAX_H, FIELD.back + depth / 2); // yan duvar (uzak uç)
  }
  const post = MAX_H + 0.14;
  box(t * 1.6, post, t * 1.6, -x, post / 2, FIELD.back);
  box(t * 1.6, post, t * 1.6, x, post / 2, FIELD.back);
  box(t * 1.6, post, t * 1.6, x, post / 2, zFront);
  // değer ekseni: sol direkte her onda bir kısa işaret
  for (let k = 1; k <= 10; k++) box(k % 5 === 0 ? 0.09 : 0.045, t, t, -x + (k % 5 === 0 ? 0.045 : 0.0225), (k / 10) * MAX_H, FIELD.back);
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Eğilim levhası: eğrinin altını dolduran, tepesinde yoğun, tabana doğru saydamlaşan ince cam yüzey */
function ribbonGeometry() {
  const count = TREND.length;
  const pos = new Float32Array(count * 2 * 3);
  const col = new Float32Array(count * 2 * 4);
  const c = PALETTE.primary;
  TREND.forEach(([x, y], j) => {
    pos.set([x, 0, 0, x, y, 0], j * 6);
    col.set([c.r, c.g, c.b, 0.02, c.r, c.g, c.b, 0.3 + 0.22 * (y / MAX_H)], j * 8);
  });
  const index: number[] = [];
  for (let j = 0; j < count - 1; j++) {
    const a = j * 2;
    index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("color", new BufferAttribute(col, 4));
  g.setIndex(index);
  return g;
}

/** Halka grafiğin bir dilimi: kalınlığı ve pahı olan gerçek bir halka parçası */
function sectorGeometry(from: number, to: number) {
  const shape = new Shape();
  shape.absarc(0, 0, RING.outer, from, to, false);
  shape.absarc(0, 0, RING.inner, to, from, true);
  shape.closePath();
  const g = new ExtrudeGeometry(shape, {
    depth: RING.depth,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: Math.max(6, Math.round(((to - from) / (Math.PI * 2)) * 72)),
  });
  g.translate(0, 0, -RING.depth / 2);
  return g;
}

const ease = (x: number) => x * x * (3 - 2 * x);

/**
 * Durak 5 — Raporlama: yerde duran metal bir kaide, üstü siyah cam. Camın üzerinde 24 saatin her biri için
 * kenarları yuvarlatılmış, içeriden ışıyan bir sütun yükselir; sütunlar cama yansır ve tabanlarından cama
 * ışık sızar. Arkalarında eğilimi gösteren saydam bir levha ve ölçek çizgileri, yanlarında kalın, dönen bir
 * halka grafik durur. Grafik kameraya dörtte üç açıyla bakar: ön, yan ve üst yüzler birlikte görünür.
 * Tümü temsilîdir (HTML'de belirtilir); sahnede metin ya da rakam yoktur.
 */
export function ReportsStop() {
  const group = useStopGroup(I, 1.4);
  const face = useRef<Group>(null);
  const donut = useRef<Group>(null);
  const ribbon = useRef<Group>(null);
  const bars = useRef<InstancedMesh>(null);
  const { reduced } = useQuality();
  const anchor = world.anchors.chart;
  /** Kaidenin yüksekliği: üstü grafiğin sıfır düzlemi, altı yerde */
  const plinth = anchor[1];

  const shared = useMemo<Shared>(
    () => ({
      heights: new Float32Array(N).fill(BASE),
      uLow: { value: PALETTE.primaryDark.clone().multiplyScalar(0.5) },
      uMid: { value: PALETTE.primary },
      uHigh: { value: PALETTE.primaryOnDark },
      uGlow: { value: 0 },
    }),
    [],
  );
  const uCam = useMemo(() => ({ value: new Vector3(0, 5, 10) }), []);

  const geo = useMemo(() => {
    const bar = new RoundedBoxGeometry(BAR.w, BASE, BAR.d, 2, BAR.r);
    bar.setAttribute("aH", new InstancedBufferAttribute(shared.heights, 1).setUsage(DynamicDrawUsage));
    let angle = 0;
    return {
      bar,
      body: new RoundedBoxGeometry(TOP.w + TOP.rim * 2, plinth, TOP.d + TOP.rim * 2, 3, 0.028),
      strip: new BoxGeometry(TOP.w + TOP.rim * 2 + 0.003, 0.012, TOP.d + TOP.rim * 2 + 0.003),
      glass: new PlaneGeometry(TOP.w, TOP.d).rotateX(-Math.PI / 2).translate(0, 0.0015, 0),
      cage: cageGeometry(),
      ribbon: ribbonGeometry(),
      sectors: DONUT.map((d) => {
        const from = angle + RING.gap;
        angle += d.share * Math.PI * 2;
        return { geometry: sectorGeometry(from, angle - RING.gap), mid: (from + angle - RING.gap) / 2 };
      }),
    };
  }, [shared, plinth]);

  const mats = useMemo(() => {
    const ribbonMat = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false });
    return {
      bar: barMaterial(shared),
      glass: floorMaterial(shared, uCam),
      // kaide gövdesi: saten metal; ortam şeritlerinin yansımasıyla okunur
      body: new MeshStandardMaterial({ color: PALETTE.graphite, metalness: 0.65, roughness: 0.36, envMapIntensity: 1.0 }),
      strip: flatMaterial(PALETTE.primary, 0.85, 1.15),
      cage: flatMaterial(PALETTE.line, 0.2),
      ribbon: ribbonMat,
      donut: {
        primary: new MeshStandardMaterial({ color: PALETTE.primary, metalness: 0.05, roughness: 0.28, emissive: PALETTE.primary, emissiveIntensity: 0.4, envMapIntensity: 1.05 }),
        steel: new MeshStandardMaterial({ color: PALETTE.line, metalness: 0.25, roughness: 0.42, envMapIntensity: 1.0 }),
        alert: new MeshStandardMaterial({ color: PALETTE.alert, metalness: 0.05, roughness: 0.3, emissive: PALETTE.alert, emissiveIntensity: 0.35, envMapIntensity: 1.0 }),
      },
    };
  }, [shared, uCam]);

  // Sütunların yerleri sabittir (yükseklik gölgelendiricide verilir): matrisler bir kez yazılır
  useLayoutEffect(() => {
    const mesh = bars.current;
    if (!mesh) return;
    const dummy = new Object3D();
    XS.forEach((x, i) => {
      dummy.position.set(x, 0, BAR.z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const w = weightOf(I, 1.2);
    // sütunlar soldan sağa sırayla yükselir
    for (let i = 0; i < N; i++) {
      const local = Math.min(1, Math.max(0, w * 1.5 - (i / N) * 0.5));
      shared.heights[i] = Math.max(BASE, HEIGHTS[i] * (1 - Math.pow(1 - local, 3)));
    }
    (geo.bar.attributes.aH as InstancedBufferAttribute).needsUpdate = true;
    shared.uGlow.value = ease(weightOf(I, 1));
    if (face.current) face.current.worldToLocal(uCam.value.copy(state.camera.position));
    if (ribbon.current) ribbon.current.scale.y = Math.max(0.001, ease(Math.min(1, w * 1.25)));
    if (donut.current) {
      // halka grafik önceki duraktan bakınca kadraj kenarında yarım görünmesin: yaklaştıkça büyür
      donut.current.scale.setScalar(Math.max(0.001, ease(weightOf(I, 1))));
      if (!reduced) donut.current.rotation.z -= delta * 0.22;
    }
  });

  const trendIntensity = () => ease(Math.min(1, Math.max(0, weightOf(I, 1.1) * 2 - 1)));

  return (
    <group ref={group}>
      <group position={[...anchor]}>
        {/* yön: site.config.ts → world.facing.chart (kameraya dörtte üç açı) */}
        <group ref={face} rotation-y={world.facing.chart}>
          {/* kaide: metal gövde + ince ışık şeridi + siyah cam üst yüzey */}
          <mesh geometry={geo.body} material={mats.body} position={[0, -plinth / 2, 0]} />
          <mesh geometry={geo.strip} material={mats.strip} position={[0, -0.05, 0]} />
          <mesh geometry={geo.glass} material={mats.glass} />
          <ContactShadow size={[TOP.w * 1.5, TOP.d * 2.4]} opacity={0.3} position={[0, -plinth + 0.004, 0]} />

          {/* 24 saat: yuvarlatılmış, içeriden ışıyan sütunlar */}
          <instancedMesh ref={bars} args={[geo.bar, mats.bar, N]} frustumCulled={false} />

          {/* ölçek kafesi (arka + uzak yan) */}
          <mesh geometry={geo.cage} material={mats.cage} />

          {/* eğilim: saydam levha + tepesinde ışıyan çizgi ve akan veri paketleri */}
          <group ref={ribbon} position={[0, 0, RIBBON_Z]}>
            <mesh geometry={geo.ribbon} material={mats.ribbon} renderOrder={1} />
            <FlowLine points={TREND} radius={0.011} packets={4} packetSize={0.034} speed={0.1} color={HEX.surface} packetColor={HEX.surface} tubeOpacity={0.92} boost={1.4} getIntensity={trendIntensity} />
          </group>

          {/* halka grafik: gece saatlerinin (alçak sütunlar) üstündeki boşlukta, hafif arkaya yatık */}
          <group position={[...RING.pos]} rotation={[-0.14, 0.12, 0]}>
            <group ref={donut}>
              {DONUT.map((d, i) => {
                const s = geo.sectors[i];
                // uyarı dilimi halkadan hafifçe dışarı çekilir
                const out = d.kind === "alert" ? 0.035 : 0;
                return <mesh key={d.kind} geometry={s.geometry} material={mats.donut[d.kind]} position={[Math.cos(s.mid) * out, Math.sin(s.mid) * out, 0]} />;
              })}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
