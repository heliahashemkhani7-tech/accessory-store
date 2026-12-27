import { storefrontModule } from "@/features/storefront/storefront.module";

import { HeroSection } from "@/components/store/home/hero-section";
import { CategorySection } from "@/components/store/home/category-section";
import { NewArrivalsSection } from "@/components/store/home/new-arrivals-section";
import { RecentlyViewedSection } from "@/components/store/home/recently-viewed-section";
import { PersonalizedRecommendationsSection } from "@/components/store/home/personalized-recommendations-section";
import { PromotionalBannersSection } from "@/components/store/home/promotional-banners-section";
import { BrandStorySection } from "@/components/store/home/brand-story-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, categories, banners } =
    await storefrontModule.getHomepageData.execute();

  return (
    <>
      <HeroSection banner={banners[0]} />
      <CategorySection categories={categories} />
      <NewArrivalsSection products={products} />
      <RecentlyViewedSection />
      <PersonalizedRecommendationsSection />
      <PromotionalBannersSection banners={banners} />
      <BrandStorySection />
    </>
  );
}

