import LandingHero from "@/components/landing/LandingHero";
import LandingFeaturedProjects from "@/components/landing/LandingFeaturedProjects";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import LandingCollaboration from "@/components/landing/LandingCollaboration";
import LandingSideShop from "@/components/landing/LandingSideShop";
import LandingFinalCta from "@/components/landing/LandingFinalCta";

/** 와이어프레임 3섹션 우선 + 하단 Collaboration/CTA/Side Shop */
export default function LandingHome() {
  return (
    <>
      <LandingHero />
      <LandingFeaturedProjects />
      <LandingHowItWorks />
      <LandingCollaboration />
      <LandingFinalCta />
      <LandingSideShop />
    </>
  );
}
