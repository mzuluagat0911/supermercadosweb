import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const prisma = await getPrisma();
  const [activeBanners, activeSeparataItems, activeTickerItems, pendingApplications, totalApplications] =
    await Promise.all([
      prisma.banner.count({ where: { active: true } }),
      prisma.separataItem.count({ where: { active: true } }),
      prisma.promoTickerItem.count({ where: { active: true } }),
      prisma.hrApplication.count({ where: { status: "PENDING" } }),
      prisma.hrApplication.count(),
    ]);

  return (
    <AdminDashboard
      stats={{
        activeBanners,
        activeSeparataItems,
        activeTickerItems,
        pendingApplications,
        totalApplications,
      }}
    />
  );
}
