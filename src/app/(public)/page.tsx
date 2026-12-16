import { HeroSlider } from "@/components/home/HeroSlider";
import { SeparataSection } from "@/components/home/SeparataSection";
import { DomiciliosSection } from "@/components/home/DomiciliosSection";
import { StoresPreview } from "@/components/home/StoresPreview";
import { PromoTicker } from "@/components/layout/PromoTicker";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const prisma = await getPrisma();
  const [banners, stores, tickerItems, separataItems, settings] = await Promise.all([
    prisma.banner.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.store.findMany({
      where: { active: true },
      orderBy: [{ brand: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.promoTickerItem.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.separataItem.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <>
      <HeroSlider banners={banners} />
      <PromoTicker items={tickerItems} />
      <SeparataSection
        items={separataItems}
        title={settings?.separataTitle}
        description={settings?.separataDescription}
      />
      <DomiciliosSection storeCount={stores.length} />
      <StoresPreview stores={stores} />
    </>
  );
}
