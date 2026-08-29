"use client";

import { useState } from "react";
import Link from "next/link";

export default function TradePage() {
  const [tab, setTab] = useState<"buy" | "sell">("buy");
  const [tf, setTf] = useState("1H");
  const [amount, setAmount] = useState("100");
  const [pair] = useState("BTC / USDT");
  const candles = [42, 38, 45, 30, 50, 35, 48, 28, 52, 40, 46, 32, 54, 36, 44];

  return (
    <div className="space-y-4">
      {/* Level header */}
      <div className="crypto-card p-4 flex justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-white">Trade Level</p>
          <p className="text-base font-black text-white mt-1">Starter Trade <span className="ml-2 text-xs font-bold px-2 py-1 rounded-full bg-[#F3BA2F] text-[#0B0E11]">Lv.1</span></p>
          <div className="mt-2 h-2 w-full max-w-[180px] bg-[#0b0e14] rounded-full overflow-hidden border border-white/10">
            <div className="h-full bg-[#F3BA2F]" style={{ width: "32%" }} />
          </div>
          <p className="text-[11px] text-white/60 mt-1">ความคืบหน้าสู่เลเวลถัดไป 32%</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-white">Trading Balance</p>
          <p className="text-lg font-black text-white mt-1">$ 0.00 <span className="text-xs font-normal text-white/60">USDT</span></p>
          <p className="text-xs text-white mt-1"><span className="text-[#0ECB81]">▲ +0.00%</span> วันนี้</p>
        </div>
      </div>

      {/* Chart */}
      <div className="crypto-card p-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold text-white">{pair} <span className="ml-2 text-xs font-mono text-[#F3BA2F]">$67,421.32</span></h3>
          <div className="flex gap-1">
            {["1M", "5M", "15M", "1H"].map((x) => (
              <button key={x} onClick={() => setTf(x)} className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${tf === x ? "bg-[#F3BA2F] text-[#0B0E11] border-[#F3BA2F]" : "bg-[#0b0e14] text-white border-white/10"}`}>{x}</button>
            ))}
          </div>
        </div>
        <div className="mt-3 h-[180px] bg-[#0b0e14] rounded-xl border border-white/10 p-3 flex items-end gap-1 overflow-hidden">
          {candles.map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
              <div className="w-full rounded-sm" style={{ height: `${h * 2.4}px`, background: i % 3 === 0 ? "#F6465D" : "#0ECB81" }} />
            </div>
          ))}
        </div>
        <p className="text-[11px] text-white/50 mt-2">กราฟตัวอย่าง — จะเชื่อม TradingView + Binance Feed</p>
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-2.5 text-center">
            <p className="text-[11px] text-white/60">ระยะเวลา</p>
            <p className="text-sm font-bold text-white">3 ชั่วโมง</p>
          </div>
          <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-2.5 text-center">
            <p className="text-[11px] text-white/60">โควตา</p>
            <p className="text-sm font-bold text-white">3 / 3</p>
          </div>
          <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-2.5 text-center">
            <p className="text-[11px] text-white/60">กำไร/เทรด</p>
            <p className="text-sm font-bold text-[#0ECB81]">0.22%</p>
          </div>
        </div>
      </div>

      {/* Buy/Sell */}
      <div className="crypto-card p-4">
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#0b0e14] rounded-xl border border-white/10">
          <button onClick={() => setTab("buy")} className={`py-2.5 rounded-lg font-black text-sm ${tab === "buy" ? "bg-[#0ECB81] text-white" : "text-white/60"}`}>ซื้อ (Buy)</button>
          <button onClick={() => setTab("sell")} className={`py-2.5 rounded-lg font-black text-sm ${tab === "sell" ? "bg-[#F6465D] text-white" : "text-white/60"}`}>ขาย (Sell)</button>
        </div>
        <label className="block text-xs font-bold text-white mt-3">จำนวน (USDT หรือ {pair.split("/")[0].trim()})</label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full mt-1.5 px-3 py-3 rounded-xl bg-[#0b0e14] border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F3BA2F]" placeholder="100" />
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {["25%", "50%", "75%", "สูงสุด"].map((x) => (
            <button key={x} onClick={() => setAmount(x === "สูงสุด" ? "1000" : String(Number(x.replace("%", "")) * 10))} className="py-2 rounded-lg bg-[#0b0e14] border border-white/10 text-xs font-bold text-white hover:border-white/20">{x}</button>
          ))}
        </div>
        <div className="mt-3 space-y-1.5 text-xs">
          <div className="flex justify-between"><span className="text-white/60">ค่าธรรมเนียม</span><span className="text-white font-bold">0% (ฟรี)</span></div>
          <div className="flex justify-between"><span className="text-white/60">กำไรโดยประมาณ</span><span className="text-[#0ECB81] font-bold">~ ${(Number(amount) * 0.0022).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-white/60">ค่าใช้จ่ายรวม</span><span className="text-white font-bold">${amount} USDT</span></div>
        </div>
        <button className={`w-full mt-3 py-3.5 rounded-xl font-black text-white ${tab === "buy" ? "bg-[#0ECB81]" : "bg-[#F6465D]"}`}>
          {tab === "buy" ? "ยืนยันซื้อ" : "ยืนยันขาย"}
        </button>
        <Link href="/settings" className="block text-center text-xs text-white/60 mt-2 hover:text-white">ตั้งค่า slippage / network →</Link>
      </div>

      {/* Orders — compact */}
      <div className="crypto-card p-3">
        <div className="flex gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-[#F3BA2F] text-[#0B0E11] text-xs font-bold">คำสั่งเปิดอยู่</span>
          <span className="px-3 py-1.5 rounded-lg bg-[#0b0e14] border border-white/10 text-white text-xs font-bold">ประวัติ</span>
        </div>
        <div className="text-center py-6 text-sm text-white/60">ยังไม่มีคำสั่ง — เริ่ม Buy/Sell ได้เลย</div>
      </div>
    </div>
  );
}
