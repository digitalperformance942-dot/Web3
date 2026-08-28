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
      <body className="bg-[#0B0E11] text-[#EAECEF] antialiased">
        <Providers>
          <Navbar />
          {children}
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
