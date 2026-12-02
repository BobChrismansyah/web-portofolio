import { Hero } from "@/components/sections/Hero";
import { StatsSection } from "@/components/sections/StatsSection";
import { StorySection } from "@/components/sections/StorySection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { GallerySection } from "@/components/sections/GallerySection";

export default function Page() {
  return (
    <>
      <Hero />
      <ExperienceSection />
      <StorySection />
      <StatsSection />
      <ProjectsSection />
      <GallerySection />
    </>
  );
}
