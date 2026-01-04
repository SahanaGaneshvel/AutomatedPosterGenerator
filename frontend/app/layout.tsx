// app/layout.tsx
import "./globals.css";
import { Crimson_Text, Inter } from "next/font/google";

const crimson = Crimson_Text({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "600", "700"]
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans"
});

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Beautiful Posters, Effortlessly Crafted",
  description: "Create stunning posters with ease using Bess. Design professional posters for events, marketing, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

