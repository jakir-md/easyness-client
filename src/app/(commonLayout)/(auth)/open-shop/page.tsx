import BecomeSellerForm from "@/components/modules/auth/BecomeSellerForm";
import SellerRegisterForm from "@/components/modules/auth/SellerRegisterForm";
import { getDefaultDashboardRoute } from "@/lib/auth-utils";
import { getUserInfo } from "@/services/auth/getUserInfo";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Open a Shop",
};

export default async function OpenShopPage() {
  const auth = await getUserInfo();

  if (auth.isAuthenticated && auth.user) {
    // Sellers and Admins already have higher/shop roles -> send to their dashboard
    if (auth.user.role !== "CUSTOMER") {
      redirect(getDefaultDashboardRoute(auth.user.roles));
    }

    // Logged-in Customer -> upgrade existing account into a Seller shop
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <BecomeSellerForm user={auth.user} />
      </div>
    );
  }

  // Guest -> register a brand new Seller account + Shop
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SellerRegisterForm />
    </div>
  );
}
