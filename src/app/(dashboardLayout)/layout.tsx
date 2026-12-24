export const dynamic = "force-dynamic";

import DashboardShell from "@/components/modules/dashboard/DashboardShell";
import { getNavItemsByRoles } from "@/lib/navItems.config";
import { getUserInfo } from "@/services/auth/getUserInfo";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getUserInfo();

  if (!auth.isAuthenticated || !auth.user) {
    redirect("/login");
  }

  let navSections = getNavItemsByRoles(auth.user.roles);

  if (auth.user.role === "SELLER" && auth.user.shopSlug) {
    navSections = navSections.map((section) =>
      section.title === "Seller Studio"
        ? {
            ...section,
            items: [
              {
                title: "My Live Shop",
                href: `/shop/${auth.user!.shopSlug}`,
                icon: "Store",
                roles: ["SELLER"],
              },
              ...section.items,
            ],
          }
        : section,
    );
  }

  return (
    <DashboardShell sections={navSections} user={auth.user}>
      {children}
    </DashboardShell>
  );
}
