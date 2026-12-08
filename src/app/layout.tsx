import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/service-worker-register";

/**
 * Deliberately NOT using next/font/google here. This app is meant to run
 * offline inside a Cordova/Capacitor WebView — depending on a Google
 * Fonts fetch at first load (or even at build time, in restricted network
 * environments) is a fragility this app doesn't need. System font stacks
 * defined in globals.css render instantly and work with zero network.
 * If you want a custom display face later, use next/font/local with a
 * font file committed to the repo instead of next/font/google.
 */

export const metadata: Metadata = {
  title: "Kasir Laundry",
  description: "Aplikasi kasir laundry — pilih layanan, catat pesanan, sinkron otomatis.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Kasir Laundry",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f8b8d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
