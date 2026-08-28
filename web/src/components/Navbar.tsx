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
    <header className="w-full max-w-md bg-[#121824] px-4 py-3 border-b border-white/5 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="bg-[#f59e0b] text-black font-bold px-2 py-0.5 rounded text-xs">M</div>
        <span className="font-semibold text-sm">
          MGT <span className="text-gray-400 text-xs">MetaGold</span>
        </span>
      </div>

      <nav className="hidden items-center gap-4 text-xs text-gray-300">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={isActive(l.href) ? "text-amber-400 font-medium" : "hover:text-white"}
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
          ● BSC
        </span>
        <ConnectButton.Custom>
          {({ account, chain, openConnectModal, mounted }) => {
            const ready = mounted;
            const connected = ready && account && chain;
            return (
              <button
                onClick={openConnectModal}
                className="bg-gradient-to-r from-amber-400 to-amber-600 text-black font-semibold text-xs px-3 py-2 rounded-xl shadow-md whitespace-nowrap max-w-[150px] truncate"
              >
                {connected ? `${account.displayName}` : "เชื่อมต่อกระเป๋าเงิน"}
              </button>
            );
          }}
        </ConnectButton.Custom>
      </div>
    </header>
  );
}
