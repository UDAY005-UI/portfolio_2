import { Suspense } from "react";
import Scene from "@/components/scene/Scene";
import SmoothScroll from "@/components/SmoothScroll";
import Footer from "@/components/ui/Footer";
import Navbar from "@/components/ui/Navbar";
import ProjectDetails from "@/components/ui/ProjectDetails";
import ProjectTitle from "@/components/ui/ProjectTitle";
import { MAX_PX } from "@/lib/scroll";

export default function Home() {
  return (
    <SmoothScroll>
      <main className="fixed inset-0 flex flex-col overflow-hidden">
        <Navbar />
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <Scene />
          <ProjectTitle />
          <ProjectDetails />
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </div>
      </main>
      <div aria-hidden style={{ height: `calc(100dvh + ${MAX_PX}px)` }} />
    </SmoothScroll>
  );
}