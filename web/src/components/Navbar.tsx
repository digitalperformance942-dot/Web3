"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "หน้าแรก" },
  { href: "/stake", label: "สเตค" },
  { href: "/trade", label: "เทรด" },
  { href: "/network", label: "เครือข่าย" },
  { href: "/settings", label: "ตั้งค่า" },
];

export default function Navbar() {
  const pathname = usePathname();
  if (pathname === "/login") return null;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <header className="sticky top-0 z-40 bg-[#0B0E11]/95 backdrop-blur border-b border-[#2B3139]">
      <div className="flex justify-between items-center px-3 py-3 gap-2">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F3BA2F] to-[#FFD76D] flex items-center justify-center text-[#0B0E11] font-black text-sm">M</span>
            <span className="text-[15px] font-bold tracking-tight">
              <span className="text-white">MGT</span>
              <span className="text-[#848E9C] font-normal text-xs ml-1">MetaGold</span>
            </span>
          </Link>
          {/* desktop nav inside shell — horizontal scroll */}
          <nav className="hidden sm:flex gap-1 overflow-x-auto no-scrollbar">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${isActive(l.href) ? "bg-[#F3BA2F] text-[#0B0E11] font-bold" : "text-[#848E9C] hover:text-white"}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-full bg-[#1E2329] border border-[#2B3139] text-[#848E9C]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0ECB81] animate-pulse" /> BSC
          </span>
          <ConnectButton chainStatus="icon" showBalance={false} accountStatus="address" />
        </div>
      </div>
    </header>
  );
}
