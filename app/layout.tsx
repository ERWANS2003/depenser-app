// app/layout.tsx
import type { Metadata } from "next";
import { Sora, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dépenses — Gérez votre budget",
  description: "Application de gestion de dépenses personnelles",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${sora.variable} ${jetbrains.variable}`}>
      <body className="bg-[#0a0f0d] text-white antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
