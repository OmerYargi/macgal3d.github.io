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
 * - <StopNav/>: sağ kenardaki durak gezgini (ilerleme göstergesi de odur)
 */
export default function HomePage() {
  return (
    <div className="relative">
      <Loader />
      <ExperienceLoader />
      <StopNav />
      <HomeStops />
    </div>
  );
}
