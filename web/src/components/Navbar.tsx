"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "M5 Matrix" },
  { href: "/stake", label: "Stake MGT" },
  { href: "/admin", label: "Admin" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <header className="flex justify-between items-center p-4 bg-white shadow-sm sticky top-0 z-40">
      <div className="flex items-center gap-6">
        <Link href="/" className="text-xl font-bold text-blue-600">
          MGT <span className="text-gray-400 font-normal text-sm">| M5</span>
        </Link>
        <nav className="hidden md:flex gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${pathname === l.href ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden sm:inline text-xs text-gray-400">BSC</span>
        <ConnectButton />
      </div>
    </header>
  );
}
