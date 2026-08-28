"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "หน้าแรก", icon: "◈", activeIcon: "◆" },
  { href: "/stake", label: "สเตค", icon: "⬢", activeIcon: "⬣" },
  { href: "/trade", label: "เทรด", icon: "◬", activeIcon: "▲" },
  { href: "/network", label: "เครือข่าย", icon: "◎", activeIcon: "◉" },
  { href: "/settings", label: "ตั้งค่า", icon: "⚙", activeIcon: "⚙" },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Spacer for fixed nav */}
      <div className="h-[76px] md:hidden" aria-hidden />
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#1E2329] border-t border-[#2B3139] md:hidden">
        <div className="flex justify-around items-center h-[68px] max-w-lg mx-auto px-1 safe-bottom">
          {TABS.map((t) => {
            const active = isActive(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-3 rounded-xl transition min-w-[56px] ${
                  active ? "text-[#F3BA2F]" : "text-[#848E9C]"
                }`}
              >
                <span className={`text-[20px] leading-none ${active ? "scale-110" : ""}`}>{active ? t.activeIcon : t.icon}</span>
                <span className={`text-[11px] font-medium leading-none ${active ? "font-bold" : ""}`}>{t.label}</span>
                {active && <span className="mt-0.5 h-0.5 w-6 rounded-full bg-[#F3BA2F]" />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop: top tabs (BottomNav hidden on desktop, Navbar handles it) */}
    </>
  );
}
