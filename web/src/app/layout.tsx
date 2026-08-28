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
      <body className="bg-[#06080a] text-[#EAECEF] antialiased">
        <Providers>
          <div className="app-shell-outer">
            <div className="app-shell">
              <Navbar />
              <main className="flex-1 flex flex-col">{children}</main>
              <BottomNav />
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
