import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "Panel Pure | Operations Dashboard",
  description: "Solar panel cleaning operations and business management for Panel Pure.",
  applicationName: "Panel Pure",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/panel-pure-app-icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/panel-pure-app-icon-192.png", sizes: "192x192", type: "image/png" }]
  },
  appleWebApp: {
    capable: true,
    title: "Panel Pure",
    statusBarStyle: "black-translucent"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#153d30"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}