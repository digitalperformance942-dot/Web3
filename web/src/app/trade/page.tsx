"use client";

import { useState } from "react";
import Link from "next/link";

export default function TradePage() {
  const [tab, setTab] = useState<"buy" | "sell">("buy");
  const [tf, setTf] = useState("1H");
  const [amount, setAmount] = useState("100");
  const [pair] = useState("BTC / USDT");

  // mock candle data for mini chart
  const candles = [42, 38, 45, 30, 50, 35, 48, 28, 52, 40, 46, 32, 54, 36, 44];

  return (
    <main className="min-h-screen bg-[#0B0E11] pb-6">
      <div className="max-w-6xl mx-auto px-3 md:px-6 pt-4">
        {/* Level header */}
        <div className="crypto-card p-4 flex flex-col md:flex-row md:justify-between gap-3">
          <div>
            <p className="text-xs text-[#848E9C]">Trade Level</p>
            <p className="text-lg font-black text-white">Starter Trade <span className="ml-2 text-xs font-bold px-2 py-1 rounded-full bg-[#F3BA2F] text-[#0B0E11]">Lv.1</span></p>
            <div className="mt-2 h-2 w-48 bg-[#0B0E11] rounded-full overflow-hidden border border-[#2B3139]">
              <div className="h-full bg-[#F3BA2F]" style={{ width: "32%" }} />
            </div>
            <p className="text-[11px] text-[#848E9C] mt-1">ความคืบหน้าสู่เลเวลถัดไป 32%</p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-[#848E9C]">Trading Balance</p>
            <p className="text-xl font-black text-white">$ 0.00 <span className="text-xs font-normal text-[#848E9C]">USDT</span></p>
            <p className="text-xs text-[#848E9C] mt-1"><span className="text-[#0ECB81]">▲ +0.00%</span> วันนี้</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-3">
          {/* Chart + limits */}
          <div className="lg:col-span-2 space-y-3">
            <div className="crypto-card p-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white">{pair} <span className="ml-2 text-xs font-mono text-[#F3BA2F]">$67,421.32</span></h3>
                <div className="flex gap-1">
                  {["1M", "5M", "15M", "1H"].map((x) => (
                    <button key={x} onClick={() => setTf(x)} className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${tf === x ? "bg-[#F3BA2F] text-[#0B0E11] border-[#F3BA2F]" : "bg-[#0B0E11] text-[#848E9C] border-[#2B3139]"}`}>{x}</button>
                  ))}
                </div>
              </div>

              {/* Mock candlestick area */}
              <div className="mt-4 h-[220px] bg-[#0B0E11] rounded-xl border border-[#2B3139] p-3 flex items-end gap-1 overflow-hidden">
                {candles.map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                    <div className="w-full rounded-sm" style={{ height: `${h * 3}px`, background: i % 3 === 0 ? "#F6465D" : "#0ECB81", opacity: 0.9 }} />
                    <div className="w-0.5 h-3 bg-[#2B3139]" />
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#5E6673] mt-2">กราฟตัวอย่าง — จะเชื่อม TradingView Lightweight Charts + Binance Feed ใน Phase ถัดไป</p>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center">
                  <p className="text-[11px] text-[#848E9C]">ระยะเวลาเทรด</p>
                  <p className="text-sm font-bold text-white">3 ชั่วโมง</p>
                </div>
                <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center">
                  <p className="text-[11px] text-[#848E9C]">โควตาวันนี้</p>
                  <p className="text-sm font-bold text-white">3 / 3 เทรด</p>
                </div>
                <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center">
                  <p className="text-[11px] text-[#848E9C]">กำไร/เทรด</p>
                  <p className="text-sm font-bold text-[#0ECB81]">0.22%</p>
                </div>
              </div>
            </div>

            {/* Open Orders & History */}
            <div className="crypto-card p-4">
              <div className="flex gap-2 mb-3">
                <span className="px-3 py-1.5 rounded-lg bg-[#F3BA2F] text-[#0B0E11] text-xs font-bold">คำสั่งเปิดอยู่</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-[#848E9C] text-xs font-bold">ประวัติ</span>
              </div>
              <div className="text-center py-10 text-sm text-[#848E9C]">ยังไม่มีคำสั่ง — เริ่ม Buy/Sell ทางขวาได้เลย</div>
            </div>
          </div>

          {/* Buy/Sell Panel */}
          <div className="crypto-card p-4 h-fit sticky top-[72px]">
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#0B0E11] rounded-xl border border-[#2B3139]">
              <button onClick={() => setTab("buy")} className={`py-2.5 rounded-lg font-black text-sm ${tab === "buy" ? "bg-[#0ECB81] text-white" : "text-[#848E9C]"}`}>ซื้อ (Buy)</button>
              <button onClick={() => setTab("sell")} className={`py-2.5 rounded-lg font-black text-sm ${tab === "sell" ? "bg-[#F6465D] text-white" : "text-[#848E9C]"}`}>ขาย (Sell)</button>
            </div>

            <label className="block text-xs text-[#848E9C] mt-4">จำนวน (USDT หรือ {pair.split("/")[0].trim()})</label>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full mt-1 px-3 py-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-white focus:outline-none focus:border-[#F3BA2F]" placeholder="100" />

            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {["25%", "50%", "75%", "สูงสุด"].map((x) => (
                <button key={x} onClick={() => setAmount(x === "สูงสุด" ? "1000" : String(Number(x.replace("%", "")) * 10))} className="py-2 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-xs font-bold text-[#848E9C] hover:text-white hover:border-[#3a4450]">{x}</button>
              ))}
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#848E9C]"><span>ค่าธรรมเนียม</span><span className="text-white">0% (ฟรี)</span></div>
              <div className="flex justify-between text-[#848E9C]"><span>กำไรโดยประมาณ</span><span className="text-[#0ECB81]">~ ${(Number(amount) * 0.0022).toFixed(2)}</span></div>
              <div className="flex justify-between text-[#848E9C]"><span>ค่าใช้จ่ายรวม</span><span className="text-white">${amount} USDT</span></div>
            </div>

            <button className={`w-full mt-4 py-3.5 rounded-xl font-black ${tab === "buy" ? "bg-[#0ECB81] text-white hover:bg-[#0abb76]" : "bg-[#F6465D] text-white hover:bg-[#e0444f]"}`}>
              {tab === "buy" ? "ยืนยันซื้อ" : "ยืนยันขาย"}
            </button>
            <p className="text-[11px] text-[#5E6673] text-center mt-2">ต้องเชื่อมกระเป๋าและมี USDT ก่อนทำรายการ — จะเชื่อม MGTTrading.sol ใน Phase ถัดไป</p>

            <Link href="/settings" className="block text-center text-xs text-[#848E9C] mt-3 hover:text-white">ตั้งค่า slippage / network →</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
