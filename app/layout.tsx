// app/layout.tsx
import "./globals.css";
import { ReactNode } from "react";
import { Fraunces, Inter, Orbitron } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
const game = Orbitron({ subsets: ["latin"], variable: "--font-game" });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${game.variable}`}>
      <body className="flex min-h-screen flex-col font-[family-name:var(--font-inter)]">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
