import type { Metadata } from "next";
import "./globals.css";

import { Inter, Space_Grotesk } from "next/font/google";

import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import Navbar from "@/components/navbar";
import Footer from "@/components/Footer"; // ✅ used below

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
});

export const metadata: Metadata = {
  title: {
    default: "Sports Gear",
    template: "%s • Sports Gear",
  },
  description:
    "Premium football jerseys and sportswear. Clean design. White & red brand.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <body className="antialiased bg-white text-gray-900">
        <CartProvider>
          {/* Global Navbar */}
          <Navbar />

          {/* Page content */}
          <main>{children}</main>

          {/* Global Cart Drawer */}
          <CartDrawer />

          {/* ✅ Global Footer (THIS FIXES YOUR ERROR) */}
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
