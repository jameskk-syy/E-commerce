import "./globals.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Navbar from "./components/nav/Navbar";
import Footer from "./components/footer/Footer";
import CartProvider from "@/providers/CartProvider";
import { Toaster } from "react-hot-toast";
import AppChrome from "./components/layout/AppChrome";

// Inter (variable, 400–800), bundled in app/fonts so builds never need to reach Google Fonts.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 800",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Brooklyn Hub | Modern Tech & Gadgets Store",
  description:
    "Kenya's premier e-commerce destination for tech, smartphones, laptops, and accessories with instant Kopo Kopo M-Pesa payments.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans text-ink bg-surface antialiased`}>
        <Toaster
          toastOptions={{
            style: {
              background: "#14201C",
              color: "#fff",
              borderRadius: "0.75rem",
              fontSize: "0.875rem",
            },
          }}
        />
        <CartProvider>
          <AppChrome navbar={<Navbar />} footer={<Footer />}>
            {children}
          </AppChrome>
        </CartProvider>
      </body>
    </html>
  );
}
