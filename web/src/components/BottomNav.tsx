"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "หน้าแรก", icon: "🏠" },
  { href: "/stake", label: "สเตค", icon: "🪙" },
  { href: "/trade", label: "เทรด", icon: "📈" },
  { href: "/network", label: "เครือข่าย", icon: "👥" },
  { href: "/settings", label: "ตั้งค่า", icon: "⚙️" },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/login") return null;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#121824] border-t border-white/10 py-2.5 px-4 flex justify-around items-center text-xs text-gray-400 z-50 md:hidden max-w-md mx-auto">
      {TABS.map((t) => {
        const active = isActive(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`flex flex-col items-center ${active ? "text-amber-400" : "text-gray-400"}`}
          >
            <span>{t.icon}</span>
            <span className="text-[10px] mt-0.5">{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
