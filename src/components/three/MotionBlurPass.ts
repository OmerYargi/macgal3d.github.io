import { ShaderMaterial, Vector2, type IUniform, type WebGLRenderer, type WebGLRenderTarget } from "three";
import { FullScreenQuad, Pass } from "three/examples/jsm/postprocessing/Pass.js";

/** Piksel başına örnek sayısı (hareket yönünde) */
const TAPS = 12;

/**
 * Kamera hareket bulanıklığı (bkz. docs/DECISIONS.md → K25) — three.js'in kendi `Pass` sınıfından türetilmiş
 * tek geçiş; ek paket yok.
 *
 * Her piksel için: derinlik dokusundan pikselin dünyadaki yeri bulunur, önceki karenin kamerasıyla ekrana
 * yeniden yansıtılır; iki konumun farkı o pikselin ekrandaki hızıdır. Görüntü bu doğru boyunca örneklenip
 * ortalanır. Sonuç bir film kamerasının deklanşörü gibidir: kameraya yakın nesneler çok, uzaktakiler az bulanır;
 * kamera dönerken her şey birlikte akar. Sabit bir "merkezden dışa" bulanıklık değildir.
 *
 * Uniform'lar `motion.ts`ten gelir (uReproject, uShutter); geçiş yalnızca kamera hareket ederken açıktır.
 */
export class MotionBlurPass extends Pass {
  private readonly material: ShaderMaterial;
  private readonly quad: FullScreenQuad;
  private frame = 0;

  constructor(shared: { uReproject: IUniform; uShutter: IUniform }, gain: number) {
    super();
    this.material = new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        tDiffuse: { value: null },
        tDepth: { value: null },
        uReproject: shared.uReproject,
        uShutter: shared.uShutter,
        uGain: { value: gain },
        uAspect: { value: new Vector2(1, 1) },
        /** En uzun bulanıklık (ekran yüksekliğinin oranı): hızlı dönüşlerde görüntü çamura dönmesin */
        uMax: { value: 0.038 },
        /** Kare sayacı: örnek kaydırması her karede değişir */
        uFrame: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform sampler2D tDepth;
        uniform mat4 uReproject;
        uniform float uShutter;
        uniform float uGain;
        uniform vec2 uAspect;
        uniform float uMax;
        uniform float uFrame;
        varying vec2 vUv;

        // Piksel başına örnek kaydırması (interleaved gradient noise): az örnekte "hayalet kopyalar" yerine ince
        // gren verir. Desen her karede kayar; göz ardışık kareleri birleştirir ve gren pürüzsüz bir bulanıklığa
        // dönüşür (sabit desen, ince parlak çizgilerde taramalı bir doku bırakıyordu).
        float jitter(vec2 p) {
          return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
        }

        void main() {
          float depth = texture2D(tDepth, vUv).x;
          // bu pikselin önceki karedeki ekran konumu
          vec4 was = uReproject * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
          vec2 velocity = vec2(0.0);
          if (was.w > 1e-4) velocity = (vUv - (was.xy / was.w * 0.5 + 0.5)) * uShutter * uGain;
          // uzunluğu sınırla (ekran yüksekliği biriminde ölçülür)
          float len = length(velocity * uAspect);
          velocity *= min(1.0, uMax / max(len, 1e-6));

          float j = jitter(gl_FragCoord.xy + uFrame * 5.588238) - 0.5;
          vec3 sum = vec3(0.0);
          float total = 0.0;
          for (int i = 0; i < ${TAPS}; i++) {
            // pozlama, karenin anına göre ortalanır: -0,5 … +0,5
            float t = (float(i) + 0.5 + j) / ${TAPS}.0 - 0.5;
            // Yumuşak deklanşör: pozlamanın ortası en çok, uçları en az katkı verir. Düz ortalama (kutu) ince
            // parlak çizgileri keskin kenarlı "şeritlere" çeviriyordu; bu pencere onları çekirdeği parlak,
            // kenarı eriyen bir ize dönüştürür.
            float w = 1.0 - 3.4 * t * t;
            sum += texture2D(tDiffuse, vUv + velocity * t).rgb * w;
            total += w;
          }
          gl_FragColor = vec4(sum / total, 1.0);
        }`,
    });
    this.quad = new FullScreenQuad(this.material);
  }

  setSize(width: number, height: number) {
    (this.material.uniforms.uAspect.value as Vector2).set(width / Math.max(1, height), 1);
  }

  render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget) {
    this.material.uniforms.tDiffuse.value = readBuffer.texture;
    this.material.uniforms.tDepth.value = readBuffer.depthTexture;
    this.frame = (this.frame + 1) % 64;
    this.material.uniforms.uFrame.value = this.frame;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }

  dispose() {
    this.material.dispose();
    this.quad.dispose();
  }
}
