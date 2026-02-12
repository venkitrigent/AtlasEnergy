import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AtlasEnergyHub - Trucking Operations",
  description: "Atlas Energy Hub - Trucking operations & task assignment by Trigent",
  icons: {
    icon: "/assets/trigent-favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#f5f6f8] text-slate-800 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
