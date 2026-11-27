import { HomeHero } from "@/components/home/home-hero";
import { HomePlans } from "@/components/home/home-plans";
import { FaqSection } from "@/components/site/faq-section";
import { SiteShell } from "@/components/site/site-shell";

export default function Home() {
  return (
    <SiteShell>
      <HomeHero />
      <HomePlans />
      <FaqSection />
    </SiteShell>
  );
}
