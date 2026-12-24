import Footer from "@/components/modules/storefront/Footer";
import MobileBottomNav from "@/components/modules/storefront/MobileBottomNav";
import Navbar from "@/components/modules/storefront/Navbar";

export default function CommonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
