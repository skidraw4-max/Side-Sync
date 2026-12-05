import LandingHero from "@/components/landing/LandingHero";
import LandingFeaturedProjects from "@/components/landing/LandingFeaturedProjects";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import LandingCollaboration from "@/components/landing/LandingCollaboration";
import LandingSideShop from "@/components/landing/LandingSideShop";
import LandingFinalCta from "@/components/landing/LandingFinalCta";

/**
 * 메인 랜딩 리뉴얼 구성
 * Hero → Featured → How it works → Collaboration → Side Shop(준비중) → Final CTA
 */
export default function LandingHome() {
  return (
    <>
      <LandingHero />
      <LandingFeaturedProjects />
      <LandingHowItWorks />
      <LandingCollaboration />
      <LandingSideShop />
      <LandingFinalCta />
    </>
  );
}
