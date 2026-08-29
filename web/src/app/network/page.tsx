"use client";

import { useState } from "react";
import { useAccount } from "wagmi";

export default function NetworkPage() {
  const { address, isConnected } = useAccount();
  const [level, setLevel] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  const referralLink = typeof window !== "undefined" && address ? `${window.location.origin}?ref=${address}` : "เชื่อมกระเป๋าเพื่อดูรหัสแนะนำ";
  const referralCode = address ? address.slice(2, 8).toUpperCase() : "—";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="space-y-3">
        {/* Upline/Downline Overview */}
        <div className="crypto-card p-3">
          <h2 className="text-sm font-bold text-white">เครือข่าย — 10 ระดับ</h2>
          <p className="text-xs text-white mt-1">แนะนำเพื่อน รับคอมมิชชันสูงสุด 10 ชั้น</p>
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-2.5 text-center">
              <p className="text-[11px] text-white">แนะนำโดยตรง (L1)</p>
              <p className="text-lg font-black text-white">0</p>
            </div>
            <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-2.5 text-center">
              <p className="text-[11px] text-white">ดาวน์ไลน์รวม</p>
              <p className="text-lg font-black text-white">0 / 10 ชั้น</p>
            </div>
            <div className="bg-[#0b0e14] border border-white/10 rounded-xl p-2.5 text-center">
              <p className="text-[11px] text-white">Team Volume</p>
              <p className="text-lg font-black text-[#F3BA2F]">$0.00</p>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="text-white">Upline:</span>
            <span className="font-mono text-white">{isConnected ? "— (ยังไม่มีผู้แนะนำ)" : "เชื่อมกระเป๋าก่อน"}</span>
          </div>
        </div>

        {/* Team Trading Volume L1-L10 */}
        <div className="crypto-card p-3">
          <h3 className="text-sm font-bold text-white">มูลค่าซื้อขายเครือข่าย</h3>
          <div className="grid grid-cols-5 gap-1.5 mt-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((lv) => (
              <div key={lv} className={`rounded-xl border p-2 text-center ${lv === level ? "bg-[#F3BA2F] border-[#F3BA2F] text-[#0B0E11]" : "bg-[#0b0e14] border-white/10 text-white"}`}>
                <p className="text-[11px] font-bold">L{lv}</p>
                <p className="text-[11px] mt-1 font-mono text-white">$0</p>
                <p className="text-[10px] text-white">0 คน</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-white mt-2">แตะเพื่อดูรายละเอียดแต่ละระดับ — จะดึงจาก MGTReferral.sol</p>
        </div>

        {/* Matching Bonus + Commission */}
        <div className="space-y-3">
          <div className="crypto-card p-3">
            <h3 className="text-sm font-bold text-white">โบนัสกำไรที่ตรงกัน (Matching)</h3>
            <p className="text-xs text-white mt-1">ปลดล็อกเมื่อมีสมาชิกโดยตรง ≥ $100</p>
            <div className="mt-2 h-2 bg-[#0b0e14] rounded-full border border-white/10 overflow-hidden">
              <div className="h-full bg-[#0ECB81]" style={{ width: "0%" }} />
            </div>
            <p className="text-xs text-white mt-1.5">0 / 1 คนที่มี $100+</p>
            <p className="text-sm font-bold text-white mt-2">โบนัสที่ได้รับ: <span className="text-[#F3BA2F]">$0.00</span></p>
          </div>

          <div className="crypto-card p-3">
            <h3 className="text-sm font-bold text-white">อัตราคอมมิชชัน</h3>
            <div className="mt-2 space-y-2">
              <div className="flex justify-between items-center bg-[#0b0e14] border border-[#F3BA2F]/30 rounded-xl px-3 py-2">
                <span className="text-sm text-white">ระดับ 1 (โดยตรง)</span>
                <span className="text-sm font-black text-[#F3BA2F]">10%</span>
              </div>
              <div className="flex justify-between items-center bg-[#0b0e14] border border-white/10 rounded-xl px-3 py-2">
                <span className="text-sm text-white">ระดับ 2 – 10</span>
                <span className="text-sm font-bold text-white">5%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Referral Link */}
        <div className="crypto-card p-3">
          <h3 className="text-sm font-bold text-white">ลิงก์แนะนำส่วนตัว</h3>
          <div className="flex flex-col md:flex-row gap-2 mt-2">
            <input readOnly value={referralLink} className="flex-1 px-3 py-2 rounded-xl bg-[#0b0e14] border border-white/10 text-sm font-mono text-white" />
            <button onClick={copyLink} className="px-6 py-2 rounded-xl bg-[#F3BA2F] text-[#0B0E11] font-black text-sm hover:bg-[#D8A800]">{copied ? "คัดลอกแล้ว ✓" : "คัดลอก"}</button>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-white">รหัส: <span className="font-mono font-bold text-white">{referralCode}</span></span>
            <span className="text-xs text-white">QR: <span className="inline-flex w-8 h-8 rounded-lg bg-white items-center justify-center text-[#0B0E11] text-[10px]">QR</span></span>
          </div>
        </div>

        {/* Bonus History + Downline */}
        <div className="crypto-card p-3">
          <div className="flex gap-2 mb-2">
            <button className="px-3 py-1.5 rounded-lg bg-[#F3BA2F] text-[#0B0E11] text-xs font-bold">โบนัสสปอนเซอร์</button>
            <button className="px-3 py-1.5 rounded-lg bg-[#0b0e14] border border-white/10 text-white text-xs font-bold">โบนัสรีเบท</button>
            <button className="px-3 py-1.5 rounded-lg bg-[#0b0e14] border border-white/10 text-white text-xs font-bold">ผังองค์กร</button>
          </div>
          <input placeholder="ค้นหาสมาชิก (address / L1-L10)" className="w-full px-3 py-2 rounded-xl bg-[#0b0e14] border border-white/10 text-sm text-white placeholder:text-white/40" />
          <div className="grid grid-cols-5 gap-1.5 mt-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((lv) => (
              <button key={lv} onClick={() => setLevel(lv)} className={`py-1.5 rounded-xl text-xs font-bold border ${level === lv ? "bg-white text-[#0B0E11] border-white" : "bg-[#0b0e14] text-white border-white/10"}`}>L{lv}</button>
            ))}
          </div>
          <div className="text-center py-3 text-sm text-white">ยังไม่มีสมาชิกในระดับ L{level} — แชร์ลิงก์แนะนำเพื่อสร้างเครือข่าย</div>
        </div>
      </div>
  );
}
