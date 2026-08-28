"use client";

import { useAccount, useReadContract } from "wagmi";
import { M5_MATRIX_ABI, MOCK_USDT_ABI, MGT_TOKEN_ABI, MGT_STAKING_ABI, ADDRESSES } from "@/lib/config";
import Link from "next/link";
import { useState } from "react";

// Mock market list — จะต่อ CoinGecko ทีหลัง
const MARKETS = [
  { sym: "BTC", name: "Bitcoin", price: "67,421.32", change: "+1.84%", up: true },
  { sym: "ETH", name: "Ethereum", price: "2,542.11", change: "+0.92%", up: true },
  { sym: "SOL", name: "Solana", price: "148.66", change: "-2.11%", up: false },
  { sym: "BNB", name: "BNB", price: "621.04", change: "+0.33%", up: true },
  { sym: "DOGE", name: "Dogecoin", price: "0.1421", change: "+3.27%", up: true },
  { sym: "MGT", name: "MetaGold", price: "1.0000", change: "+0.00%", up: true },
];

const SHORTCUTS = [
  { label: "วีซ่า", icon: "💳" },
  { label: "โทเค็น", icon: "🪙" },
  { label: "สตาร์ซูม", icon: "⭐" },
  { label: "เช็คอิน", icon: "📅" },
  { label: "ของรางวัล", icon: "🎁" },
  { label: "กระเป๋าเงิน", icon: "👛" },
  { label: "สเตค", icon: "⬢", href: "/stake" },
  { label: "เทรด", icon: "◬", href: "/trade" },
];

export default function HomePage() {
  const { address, isConnected } = useAccount();
  const [referrer, setReferrer] = useState("");

  const { data: userData } = useReadContract({
    address: ADDRESSES.M5_MATRIX as `0x${string}`,
    abi: M5_MATRIX_ABI,
    functionName: "getUserByWallet",
    args: address ? [address] : undefined,
    query: { enabled: !!address && !!ADDRESSES.M5_MATRIX && ADDRESSES.M5_MATRIX !== "0x0000000000000000000000000000000000000000" },
  } as any);

  const { data: usdtBal } = useReadContract({
    address: ADDRESSES.MOCK_USDT as `0x${string}`,
    abi: MOCK_USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address && !!ADDRESSES.MOCK_USDT && ADDRESSES.MOCK_USDT !== "0x0000000000000000000000000000000000000000" },
  } as any);

  const { data: mgtBal } = useReadContract({
    address: ADDRESSES.MGT_TOKEN as `0x${string}`,
    abi: MGT_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address && !!ADDRESSES.MGT_TOKEN && ADDRESSES.MGT_TOKEN !== "0x0000000000000000000000000000000000000000" },
  } as any);

  const fmt = (v: bigint | undefined) => (v ? (Number(v) / 1e18).toFixed(2) : "0.00");
  const isRegistered = (userData as any)?.isRegistered;
  const rank = Number((userData as any)?.currentRank || 0);
  const rankLabel = rank === 0 ? "UNRANKED" : `Rank ${rank}`;

  return (
    <main className="min-h-screen bg-[#0B0E11] pb-6 md:pb-0">
      <div className="max-w-6xl mx-auto px-3 md:px-6 pt-4">
        {/* 1. Profile & Rank */}
        <div className="crypto-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F3BA2F] to-[#8a6a0a] flex items-center justify-center text-[#0B0E11] font-black">
              {(address?.slice(2, 4) || "GT").toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{isConnected ? `${address?.slice(0, 6)}…${address?.slice(-4)}` : "ยังไม่เชื่อมกระเป๋า"}</p>
              <p className="text-xs text-[#848E9C]">{isConnected ? (isRegistered ? `Rank: ${rankLabel}` : "ยังไม่สมัครสมาชิก") : "เชื่อม MetaMask เพื่อเริ่ม"}</p>
            </div>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${rank > 0 ? "bg-[#F3BA2F] text-[#0B0E11] border-[#F3BA2F]" : "bg-[#1E2329] text-[#848E9C] border-[#2B3139]"}`}>
            {rank > 0 ? `★ ${rankLabel}` : "UNRANKED"}
          </span>
        </div>

        {/* 2. Total Portfolio + P&L sparkline */}
        <div className="crypto-card p-4 mt-3">
          <p className="text-xs text-[#848E9C]">Total Asset Portfolio</p>
          <div className="flex items-end justify-between mt-1">
            <div>
              <p className="text-2xl md:text-3xl font-black text-white tracking-tight">$ {isConnected ? fmt(mgtBal as bigint) : "0.00"} <span className="text-sm font-normal text-[#848E9C]">USD</span></p>
              <p className="text-xs mt-1"><span className="text-[#0ECB81]">▲ +2.4%</span> <span className="text-[#848E9C]">วันนี้ (+$0.00)</span></p>
            </div>
            {/* mini sparkline svg */}
            <svg width="120" height="36" viewBox="0 0 120 36" className="opacity-80">
              <polyline fill="none" stroke="#0ECB81" strokeWidth="2" points="0,28 20,22 40,26 60,12 80,18 100,8 120,14" />
              <polyline fill="none" stroke="#F3BA2F" strokeWidth="1.2" opacity="0.5" points="0,30 20,28 40,24 60,20 80,16 100,14 120,10" />
            </svg>
          </div>
        </div>

        {/* 3. Asset Breakdown 6 cards */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mt-3">
          {[
            { k: "ยอดฝาก", v: fmt(usdtBal as bigint), sub: "USDT", c: "text-white" },
            { k: "คอมมิชชัน", v: "0.00", sub: "USDT", c: "text-[#0ECB81]" },
            { k: "ล็อก 100 วัน", v: "0.00", sub: "USDT", c: "text-white" },
            { k: "ยอดสเตค", v: fmt(mgtBal as bigint), sub: "MGT", c: "text-[#F3BA2F]" },
            { k: "ยอดเกม", v: "0.00", sub: "USDT", c: "text-white" },
            { k: "MGT Balance", v: fmt(mgtBal as bigint), sub: "MGT", c: "text-[#F3BA2F]" },
          ].map((x) => (
            <div key={x.k} className="crypto-card p-3 text-center">
              <p className="text-[11px] text-[#848E9C] leading-tight">{x.k}</p>
              <p className={`text-sm font-bold mt-1 ${x.c}`}>{x.v}</p>
              <p className="text-[11px] text-[#5E6673]">{x.sub}</p>
            </div>
          ))}
        </div>

        {/* 4. Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <Link href="/stake" className="py-3.5 rounded-xl bg-[#F3BA2F] text-[#0B0E11] font-black text-center hover:bg-[#D8A800] transition">＋ เติมเงิน</Link>
          <button className="py-3.5 rounded-xl bg-[#1E2329] border border-[#2B3139] text-white font-bold hover:bg-[#2B3139] transition">↗ ถอนเงิน</button>
        </div>

        {/* 5. Shortcuts */}
        <div className="crypto-card p-3 mt-3">
          <p className="text-xs font-bold text-[#848E9C] mb-2">ฟีเจอร์</p>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
            {SHORTCUTS.map((s) => {
              const inner = (
                <div className="flex flex-col items-center gap-1.5 py-2 rounded-xl hover:bg-[#2B3139] transition">
                  <span className="w-10 h-10 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex items-center justify-center text-lg">{s.icon}</span>
                  <span className="text-[11px] text-[#EAECEF]">{s.label}</span>
                </div>
              );
              return s.href ? <Link key={s.label} href={s.href}>{inner}</Link> : <div key={s.label}>{inner}</div>;
            })}
          </div>
        </div>

        {/* 6. P2P + Leaderboard + Markets in grid on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-3">
          {/* P2P */}
          <div className="crypto-card p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">P2P Transfer</h3>
              <span className="text-xs px-2 py-1 rounded-full bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30">โอนหากันได้</span>
            </div>
            <div className="flex gap-2">
              <input placeholder="ที่อยู่ผู้รับ (0x...)" className="flex-1 px-3 py-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-sm text-white placeholder:text-[#5E6673] focus:outline-none focus:border-[#F3BA2F]" />
              <button className="px-5 py-2.5 rounded-xl bg-[#F3BA2F] text-[#0B0E11] font-bold text-sm">โอน</button>
            </div>
            <p className="text-[11px] text-[#848E9C] mt-2">โอน MGT/USDT หากันระหว่างสมาชิก — on-chain, ยืนยันผ่านกระเป๋า</p>
            {/* Top Traders */}
            <div className="mt-4 pt-4 border-t border-[#2B3139]">
              <p className="text-xs font-bold text-[#848E9C] mb-2">Top Traders</p>
              <div className="space-y-2">
                {[
                  { r: 1, addr: "0x8f3a…9c21", vol: "$142,390" },
                  { r: 2, addr: "0x1a2b…4e77", vol: "$98,120" },
                  { r: 3, addr: "0x5c9d…11aa", vol: "$76,540" },
                ].map((t) => (
                  <div key={t.r} className="flex justify-between items-center text-sm">
                    <span className="text-[#848E9C]">#{t.r} <span className="text-white font-mono ml-2">{t.addr}</span></span>
                    <span className="font-bold text-white">{t.vol}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Market Assets */}
          <div className="crypto-card p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">Market Assets</h3>
              <span className="text-xs text-[#848E9C]">Real-time</span>
            </div>
            <div className="space-y-2">
              {MARKETS.map((m) => (
                <div key={m.sym} className="flex items-center justify-between py-2 border-b border-[#2B3139]/60 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#0B0E11] border border-[#2B3139] flex items-center justify-center text-xs font-bold text-white">{m.sym.slice(0, 3)}</span>
                    <div>
                      <p className="text-sm font-bold text-white leading-none">{m.sym}</p>
                      <p className="text-[11px] text-[#848E9C]">{m.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">${m.price}</p>
                    <p className={`text-xs font-medium ${m.up ? "text-[#0ECB81]" : "text-[#F6465D]"}`}>{m.change}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#5E6673] mt-3">* ราคาตัวอย่าง — จะเชื่อม CoinGecko/Binance API แบบเรียลไทม์ใน Phase ถัดไป</p>
          </div>
        </div>

        {/* Register CTA if not registered */}
        {isConnected && !isRegistered && (
          <div className="crypto-card p-4 mt-3 border-[#F3BA2F]/30">
            <h3 className="font-bold text-white">สมัครสมาชิก M5 Matrix</h3>
            <p className="text-xs text-[#848E9C] mt-1">ใส่รหัสผู้ชวน (ถ้ามี) แล้วเข้าร่วมระบบ</p>
            <input value={referrer} onChange={(e) => setReferrer(e.target.value)} placeholder="0x... (ผู้แนะนำ — เว้นว่างได้)" className="w-full mt-3 px-3 py-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-sm text-white placeholder:text-[#5E6673] focus:outline-none focus:border-[#F3BA2F]" />
            <button className="w-full mt-3 py-3 rounded-xl bg-[#F3BA2F] text-[#0B0E11] font-black">เข้าร่วมเลย</button>
          </div>
        )}

        <p className="text-center text-[11px] text-[#5E6673] mt-6 pb-2">MGT · MetaGold Token · BSC · Dark Crypto UI — อ้างอิงโครงสร้าง Starlika.ai 5 ส่วน</p>
      </div>
    </main>
  );
}
