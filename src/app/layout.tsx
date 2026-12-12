import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Panel Pure | Operations Dashboard",
  description: "Solar panel cleaning operations and business management for Panel Pure.",
  applicationName: "Panel Pure"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}