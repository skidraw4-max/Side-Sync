import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ExploreProjects from "@/components/explore/ExploreProjects";
import AdBanner from "@/components/AdBanner";
import { ADSENSE_CLIENT_ID, ADSENSE_SLOTS } from "@/lib/ads-config";

export default function ExplorePage() {
  return (
    <div className="min-h-screen bg-[#0F1A2A]">
      <Header />
      <main className="page-content-scale pb-16 pt-[calc(4.25rem/var(--page-content-scale))] md:pt-[calc(5.75rem/var(--page-content-scale))]">
        <ExploreProjects />
      </main>
      <div className="mx-auto max-w-4xl px-4 pb-4 md:pb-5">
        <AdBanner
          adSlotId={ADSENSE_SLOTS.homeFooter}
          adClientId={ADSENSE_CLIENT_ID || undefined}
          className="w-full"
        />
      </div>
      <Footer />
    </div>
  );
}
