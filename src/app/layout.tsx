import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Whisora",
  description: "Share moments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} dark h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-black text-white selection:bg-purple-500/30">
        <Navbar />
        <main className="flex-1 w-full max-w-md mx-auto relative h-[100dvh] overflow-hidden bg-[#09090b] shadow-2xl sm:border-x sm:border-white/10 flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
