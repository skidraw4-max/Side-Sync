import LandingHero from "@/components/landing/LandingHero";
import LandingFeaturedProjects from "@/components/landing/LandingFeaturedProjects";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import LandingCollaboration from "@/components/landing/LandingCollaboration";
import LandingSideShop from "@/components/landing/LandingSideShop";
import LandingFinalCta from "@/components/landing/LandingFinalCta";

/**
 * 메인 랜딩 (와이어프레임)
 * Hero → Discovery → How it works → Collaboration → Side Shop(축소) → Final CTA
 */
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
