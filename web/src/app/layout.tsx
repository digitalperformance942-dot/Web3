import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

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
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
