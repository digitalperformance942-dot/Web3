"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useState } from "react";
import { MGT_STAKING_ABI, ADDRESSES } from "@/lib/config";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Modal from "@/components/Modal";

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const [newApy, setNewApy] = useState("1200");
  const [modal, setModal] = useState<{ open: boolean; msg: string; title?: string }>({ open: false, msg: "" });

  const { data: owner } = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "owner",
    query: { enabled: true },
  });

  const { data: apyBps } = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "apyBps",
    query: { enabled: true },
  });

  const { data: totalStaked } = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "getTotalStaked",
    query: { enabled: true },
  });

  const { writeContractAsync, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash });

  const isOwner = !!address && !!owner && (owner as string).toLowerCase() === address.toLowerCase();

  const handleSetApy = async () => {
    try {
      const v = Number(newApy);
      if (isNaN(v) || v <= 0 || v > 5000) throw new Error("APY ต้อง 1-5000 bps (0.01% - 50%)");
      await writeContractAsync({
        address: ADDRESSES.MGT_STAKING,
        abi: MGT_STAKING_ABI,
        functionName: "setAPY",
        args: [BigInt(v)],
      });
      setModal({ open: true, title: "สำเร็จ", msg: `เปลี่ยน APY เป็น ${v} bps (${v / 100}%) แล้ว` });
    } catch (e: any) {
      setModal({ open: true, title: "ล้มเหลว", msg: e?.shortMessage || e?.message || "Unknown error" });
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800">Admin — จัดการระบบ MGT</h1>
        <p className="text-sm text-gray-500 mt-1">เฉพาะกระเป๋า owner ของ MGTStaking เท่านั้น</p>

        {!isConnected ? (
          <div className="bg-white rounded-2xl shadow p-8 text-center mt-6 text-gray-500">เชื่อมกระเป๋าเพื่อตรวจสอบสิทธิ์</div>
        ) : !isOwner ? (
          <div className="bg-white rounded-2xl shadow p-6 mt-6">
            <p className="text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
              กระเป๋านี้ไม่ใช่ owner — ปัจจุบัน owner คือ <span className="font-mono font-bold">{String(owner || "-")}</span>
              <br />
              เชื่อมด้วยกระเป๋า owner เพื่อปรับ APY ได้
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500">APY ปัจจุบัน</p>
                <p className="font-bold">{apyBps ? `${Number(apyBps) / 100}% (${String(apyBps)} bps)` : "-"}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500">Total Staked</p>
                <p className="font-bold">{String(totalStaked || "0")}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 text-sm text-green-800">✅ คุณคือ owner — สามารถเปลี่ยน APY ได้</div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <p className="text-xs text-gray-500">APY ปัจจุบัน</p>
                <p className="text-xl font-bold text-blue-700">{apyBps ? `${Number(apyBps) / 100}%` : "-"}</p>
                <p className="text-xs text-gray-400">{String(apyBps || "")} bps</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-3 text-center">
                <p className="text-xs text-gray-500">Total Staked</p>
                <p className="text-xl font-bold text-purple-700">{String(totalStaked || "0")}</p>
              </div>
            </div>

            <label className="text-sm font-medium text-gray-700">APY ใหม่ (bps) — 1200 = 12%</label>
            <div className="flex gap-2 mt-2">
              <input value={newApy} onChange={(e) => setNewApy(e.target.value)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="1200" />
              <button onClick={handleSetApy} disabled={isPending || isConfirming} className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50">
                {isPending || isConfirming ? "กำลัง..." : "setAPY"}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">จำกัดไม่เกิน 5000 bps (50%) — ตรวจ chain ให้ถูกต้องก่อนกด (BSC Testnet/Mainnet)</p>
          </div>
        )}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, msg: "" })} title={modal.title}>
        <p className="text-sm text-gray-600 break-words">{modal.msg}</p>
        <button onClick={() => setModal({ open: false, msg: "" })} className="mt-4 w-full py-2.5 bg-blue-600 text-white rounded-xl font-bold">ปิด</button>
      </Modal>

      <Footer />
    </main>
  );
}
