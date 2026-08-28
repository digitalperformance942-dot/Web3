"use client";

import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
// @ts-ignore
import { parseEther, formatEther } from "viem";
import { MGT_TOKEN_ABI, MGT_STAKING_ABI, ADDRESSES } from "@/lib/config";
import Modal from "./Modal";

type LockOption = 1 | 2 | 3;
const LOCK_LABEL: Record<LockOption, string> = { 1: "30 วัน", 2: "90 วัน", 3: "120 วัน" };
const LOCK_APY_HINT: Record<LockOption, string> = { 1: "APY 12% ≈ 0.98% ต่อ 30 วัน", 2: "APY 12% ≈ 2.95% ต่อ 90 วัน", 3: "APY 12% ≈ 3.94% ต่อ 120 วัน" };

export default function StakeCard() {
  const { address, isConnected } = useAccount();
  const [amount, setAmount] = useState("100");
  const [lockPeriod, setLockPeriod] = useState<LockOption>(1);
  const [modal, setModal] = useState<{ open: boolean; msg: string; title?: string }>({ open: false, msg: "" });

  const { data: mgtBalance } = useReadContract({
    address: ADDRESSES.MGT_TOKEN,
    abi: MGT_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: allowance } = useReadContract({
    address: ADDRESSES.MGT_TOKEN,
    abi: MGT_TOKEN_ABI,
    functionName: "allowance",
    args: address ? [address, ADDRESSES.MGT_STAKING] : undefined,
    query: { enabled: !!address },
  });

  const { writeContractAsync, data: txHash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash });

  const needsApprove = (() => {
    try {
      const amt = parseEther(amount || "0");
      return !allowance || (allowance as bigint) < amt;
    } catch { return true; }
  })();

  const handleApprove = async () => {
    try {
      const amt = parseEther(amount || "0");
      await writeContractAsync({
        address: ADDRESSES.MGT_TOKEN,
        abi: MGT_TOKEN_ABI,
        functionName: "approve",
        args: [ADDRESSES.MGT_STAKING, amt],
      });
      setModal({ open: true, title: "Approve สำเร็จ", msg: "Approve MGT เรียบร้อย — กด Stake ต่อได้เลย" });
    } catch (e: any) {
      setModal({ open: true, title: "Approve ล้มเหลว", msg: e?.shortMessage || e?.message || "Unknown" });
    }
  };

  const handleStake = async () => {
    try {
      const amt = parseEther(amount || "0");
      if (amt <= 0n) throw new Error("ใส่จำนวน MGT ให้ถูกต้อง");
      await writeContractAsync({
        address: ADDRESSES.MGT_STAKING,
        abi: MGT_STAKING_ABI,
        functionName: "stake",
        args: [amt, lockPeriod],
      });
      setModal({ open: true, title: "Stake สำเร็จ", msg: `Stake ${amount} MGT ระยะ ${LOCK_LABEL[lockPeriod]} เรียบร้อย — รอครบกำหนดแล้วกด Unstake` });
    } catch (e: any) {
      setModal({ open: true, title: "Stake ล้มเหลว", msg: e?.shortMessage || e?.message || "Unknown" });
    }
  };

  if (!isConnected) {
    return <div className="bg-white rounded-2xl shadow p-6 text-center text-gray-500">เชื่อมต่อกระเป๋าเพื่อ Stake MGT</div>;
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="font-bold text-gray-800 mb-1">Stake MGT</h3>
        <p className="text-sm text-gray-500 mb-4">เลือกจำนวนและระยะล็อก 30/90/120 วัน — APY 12% ต่อปี</p>

        <div className="bg-blue-50 rounded-xl p-3 mb-4 flex justify-between">
          <span className="text-sm text-gray-600">ยอด MGT ในกระเป๋า</span>
          <span className="font-bold text-blue-700">{mgtBalance ? Number(formatEther(mgtBalance as bigint)).toFixed(2) : "0"} MGT</span>
        </div>

        <label className="text-sm font-medium text-gray-700">จำนวน MGT ที่ต้องการ Stake</label>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="เช่น 1000"
          className="w-full mt-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="mt-4">
          <label className="text-sm font-medium text-gray-700">ระยะเวลาล็อก</label>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {( [1,2,3] as LockOption[]).map((v) => (
              <button
                key={v}
                onClick={() => setLockPeriod(v)}
                className={`py-3 rounded-xl font-bold border ${lockPeriod === v ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
              >
                {LOCK_LABEL[v]}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">{LOCK_APY_HINT[lockPeriod]}</p>
        </div>

        <div className="flex gap-2 mt-6">
          {needsApprove ? (
            <button onClick={handleApprove} disabled={isPending || isConfirming} className="flex-1 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 disabled:opacity-50">
              {isPending || isConfirming ? "กำลังทำรายการ..." : "1. Approve MGT"}
            </button>
          ) : (
            <button onClick={handleStake} disabled={isPending || isConfirming} className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50">
              {isPending || isConfirming ? "กำลัง Stake..." : "2. Stake"}
            </button>
          )}
        </div>
        <p className="text-xs text-gray-400 text-center mt-3">ต้อง Approve ก่อน Stake ครั้งแรก — แต่ละครั้งจะ lock ตามระยะที่เลือก</p>
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, msg: "" })} title={modal.title}>
        <p className="text-sm text-gray-600 break-words">{modal.msg}</p>
        <button onClick={() => setModal({ open: false, msg: "" })} className="mt-4 w-full py-2.5 bg-blue-600 text-white rounded-xl font-bold">ปิด</button>
      </Modal>
    </>
  );
}
