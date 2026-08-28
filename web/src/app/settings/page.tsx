"use client";

import { useAccount } from "wagmi";
import { useState } from "react";

export default function SettingsPage() {
  const { address, isConnected } = useAccount();
  const [lang, setLang] = useState<"th" | "en">("th");
  const [currency, setCurrency] = useState("USD");

  return (
    <main className="min-h-screen bg-[#0B0E11] pb-6">
      <div className="max-w-3xl mx-auto px-3 md:px-6 pt-4 space-y-3">
        {/* Account & Security */}
        <div className="crypto-card p-4">
          <h3 className="text-sm font-bold text-white">บัญชี & ความปลอดภัย</h3>
          <div className="mt-3 space-y-3">
            <div className="flex justify-between items-center py-2.5 border-b border-[#2B3139]/60">
              <div><p className="text-sm text-white">อีเมล</p><p className="text-xs text-[#848E9C]">{isConnected ? "ยังไม่ผูกอีเมล" : "เชื่อมกระเป๋าก่อน"}</p></div>
              <button className="px-3 py-1.5 rounded-lg bg-[#1E2329] border border-[#2B3139] text-xs font-bold text-white">จัดการ</button>
            </div>
            <div className="flex justify-between items-center py-2.5 border-b border-[#2B3139]/60">
              <div><p className="text-sm text-white">รหัสผ่าน</p><p className="text-xs text-[#848E9C]">เปลี่ยนรหัสผ่าน</p></div>
              <button className="px-3 py-1.5 rounded-lg bg-[#1E2329] border border-[#2B3139] text-xs font-bold text-white">เปลี่ยน</button>
            </div>
            <div className="flex justify-between items-center py-2.5">
              <div><p className="text-sm text-white">KYC ยืนยันตัวตน</p><p className="text-xs text-[#F6465D]">ยังไม่ยืนยัน</p></div>
              <span className="px-3 py-1.5 rounded-lg bg-[#F3BA2F] text-[#0B0E11] text-xs font-black">ยืนยัน</span>
            </div>
            <div className="flex justify-between items-center py-2.5 border-t border-[#2B3139]/60">
              <p className="text-sm text-white">2FA</p>
              <span className="text-xs text-[#848E9C]">เร็วๆ นี้</span>
            </div>
          </div>
        </div>

        {/* Wallet */}
        <div className="crypto-card p-4">
          <h3 className="text-sm font-bold text-white">กระเป๋าเงิน (Web3)</h3>
          <p className="text-xs text-[#848E9C] mt-1">จัดการการเชื่อมต่อกับ Smart Contract MGT</p>
          <div className="mt-3 bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3">
            <p className="text-xs text-[#848E9C]">ที่อยู่ปัจจุบัน</p>
            <p className="font-mono text-sm text-white mt-1">{isConnected ? address : "ยังไม่เชื่อมต่อ"}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center">
              <p className="text-lg">🦊</p><p className="text-xs text-white mt-1">MetaMask</p><p className="text-[11px] text-[#0ECB81]">แนะนำ</p>
            </div>
            <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center opacity-60">
              <p className="text-lg">🔗</p><p className="text-xs text-white mt-1">WalletConnect</p><p className="text-[11px] text-[#848E9C]">รองรับ</p>
            </div>
            <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center opacity-60">
              <p className="text-lg">◬</p><p className="text-xs text-white mt-1">เครือข่าย</p><p className="text-[11px] text-[#848E9C]">BSC</p>
            </div>
          </div>
          <p className="text-[11px] text-[#5E6673] mt-3">เปลี่ยนเครือข่ายด้วยปุ่มใน header (wagmi) — อย่าเก็บ Private Key ใน frontend</p>
        </div>

        {/* Language & Theme */}
        <div className="crypto-card p-4">
          <h3 className="text-sm font-bold text-white">ภาษา & ธีม</h3>
          <div className="mt-3 space-y-3">
            <div className="flex justify-between items-center">
              <p className="text-sm text-white">ภาษา</p>
              <div className="flex gap-1 p-1 bg-[#0B0E11] rounded-xl border border-[#2B3139]">
                <button onClick={() => setLang("th")} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${lang === "th" ? "bg-[#F3BA2F] text-[#0B0E11]" : "text-[#848E9C]"}`}>ไทย</button>
                <button onClick={() => setLang("en")} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${lang === "en" ? "bg-[#F3BA2F] text-[#0B0E11]" : "text-[#848E9C]"}`}>English</button>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-sm text-white">ธีม</p>
              <span className="px-3 py-1.5 rounded-full bg-[#F3BA2F] text-[#0B0E11] text-xs font-bold">Dark (Crypto)</span>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-sm text-white">สกุลเงินแสดงผล</p>
              <div className="flex gap-1 p-1 bg-[#0B0E11] rounded-xl border border-[#2B3139]">
                {["USD", "THB"].map((c) => (
                  <button key={c} onClick={() => setCurrency(c)} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${currency === c ? "bg-white text-[#0B0E11]" : "text-[#848E9C]"}`}>{c}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="crypto-card p-4">
          <h3 className="text-sm font-bold text-white">ช่วยเหลือ & ประกาศ</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center hover:border-[#3a4450]">
              <p className="text-sm font-bold text-white">ศูนย์ช่วยเหลือ</p><p className="text-[11px] text-[#848E9C]">FAQ</p>
            </a>
            <a className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center hover:border-[#3a4450]">
              <p className="text-sm font-bold text-white">ติดต่อ Support</p><p className="text-[11px] text-[#848E9C]">Telegram / LINE</p>
            </a>
            <a className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center hover:border-[#3a4450]">
              <p className="text-sm font-bold text-white">ข้อตกลงใช้งาน</p><p className="text-[11px] text-[#848E9C]">Terms</p>
            </a>
            <a className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 text-center hover:border-[#3a4450]">
              <p className="text-sm font-bold text-white">ประกาศ</p><p className="text-[11px] text-[#848E9C]">Announcements</p>
            </a>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#5E6673]">MGT v0.1 · BSC Testnet → Mainnet · อย่าแชร์ Private Key</p>
      </div>
    </main>
  );
}
