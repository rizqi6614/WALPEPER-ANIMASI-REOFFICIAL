import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckoutModal from "@/components/CheckoutModal";

export const metadata: Metadata = {
  title: "AQUAPIXEL — Akuarium Digital Pixel-Art Live Wallpaper (.HTML)",
  description:
    "Ubah monitor menjadi akuarium retro pixel-art yang estetik. Ringan, berbasis HTML5, dan interaktif. Sempurna untuk ambient desk setup!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const midtransClientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  const isProd = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
  const snapScriptUrl = isProd
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";
  const shouldLoadSnap = Boolean(
    midtransClientKey && !midtransClientKey.includes("your-client-key")
  );

  return (
    <html lang="id" className="dark">
      <body className="font-sans antialiased text-slate-100 selection:bg-[#3EF2B2] selection:text-[#05161A]">
        {shouldLoadSnap && (
          <Script
            src={snapScriptUrl}
            data-client-key={midtransClientKey}
            strategy="afterInteractive"
          />
        )}
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <CheckoutModal />
        </AuthProvider>
      </body>
    </html>
  );
}
