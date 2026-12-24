import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import CartAddedPill from "@/components/shared/CartAddedPill";
import TanstackProvider from "@/lib/tanstack/TanstackProvider";
import Providers from "./providers";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Easyness — Curated Small Business Boutique",
    template: "%s | Easyness",
  },
  description:
    "Discover handcrafted ceramics, full-grain leather goods, home fragrance, and everyday heirloom objects from independent small-business ateliers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>
          <TanstackProvider>{children}</TanstackProvider>
          <CartAddedPill />
          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              className: "font-sans border border-border",
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
