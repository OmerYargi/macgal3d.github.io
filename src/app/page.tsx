import type { Metadata } from "next";
import { home } from "@/content/site.config";
import { HomeStops } from "@/components/home/HomeStops";
import { Loader } from "@/components/home/Loader";
import { StopNav } from "@/components/home/StopNav";
import { ExperienceLoader } from "@/components/three/ExperienceLoader";

export const metadata: Metadata = {
  title: { absolute: home.metaTitle },
  alternates: { canonical: "/" },
};

/**
 * Ana sayfa: 3D yolculuk.
 * - <ExperienceLoader/>: sabit 3D tuval (yalnızca istemci, WebGL yoksa statik zemin)
 * - <HomeStops/>: metinler — sunucuda render edilir, tuvalin ÜSTÜNDE akar
 */
export default function HomePage() {
  return (
    <div className="relative bg-night">
      <Loader />
      <ExperienceLoader />
      {/* Sayfa üstü okuma ilerleme çubuğu (kaydırmaya bağlı, JS'siz) */}
      <div
        aria-hidden="true"
        className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-blue via-sky to-cyan"
      />
      <StopNav />
      <HomeStops />
    </div>
  );
}
