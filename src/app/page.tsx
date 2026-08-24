import { Suspense } from "react";
import { HomeSkeleton } from "@/components/home";
import { HomeContent } from "./home-content";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
