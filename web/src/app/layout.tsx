import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "MGT — MetaGold Token | M5 Matrix",
  description: "MGT Staking 12% APY (30/90/120 วัน) + M5 Matrix 1:2 Binary Tree on BSC — แยกสถาปัตยกรรมชัดเจน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="bg-[#0b0e14] text-white antialiased">
        <Providers>
          <div className="min-h-screen bg-[#0b0e14] flex flex-col items-center pb-24">
            <Navbar />
            <main className="w-full max-w-md p-4 flex-1 flex flex-col">{children}</main>
            <BottomNav />
          </div>
        </Providers>
      </body>
    </html>
  );
}
