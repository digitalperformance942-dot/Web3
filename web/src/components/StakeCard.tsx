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

  const setRatio = (pct: number) => {
    try {
      const bal = mgtBalance ? Number(formatEther(mgtBalance as bigint)) : 0;
      setAmount(((bal * pct) / 100).toFixed(2));
    } catch {}
  };

  if (!isConnected) {
    return <div className="crypto-card p-6 text-center text-[#848E9C] text-sm">เชื่อมต่อกระเป๋าเพื่อ Stake MGT — รองรับ MetaMask / WalletConnect</div>;
  }

  return (
    <>
      <div className="crypto-card p-5">
        <h3 className="font-bold text-white">Stake MGT</h3>
        <p className="text-xs text-[#848E9C] mt-1">เลือกจำนวนและระยะล็อก 30/90/120 วัน — APY 12% ต่อปี</p>

        <div className="mt-4 bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3 flex justify-between">
          <span className="text-xs text-[#848E9C]">ยอด MGT ในกระเป๋า</span>
          <span className="font-bold text-[#F3BA2F] font-mono text-sm">{mgtBalance ? Number(formatEther(mgtBalance as bigint)).toFixed(2) : "0.00"} MGT</span>
        </div>

        <label className="block text-xs font-medium text-[#848E9C] mt-4">จำนวน MGT ที่ต้องการ Stake</label>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="เช่น 1000"
          className="w-full mt-1 px-3 py-3 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-white placeholder:text-[#5E6673] focus:outline-none focus:border-[#F3BA2F]"
        />
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {[25, 50, 75, 100].map((pct) => (
            <button key={pct} onClick={() => setRatio(pct)} className="py-2 rounded-lg bg-[#0B0E11] border border-[#2B3139] text-xs font-bold text-[#848E9C] hover:text-white hover:border-[#3a4450]">
              {pct === 100 ? "สูงสุด" : `${pct}%`}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <label className="text-xs font-medium text-[#848E9C]">ระยะเวลาล็อก</label>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {([1, 2, 3] as LockOption[]).map((v) => (
              <button
                key={v}
                onClick={() => setLockPeriod(v)}
                className={`py-3 rounded-xl font-bold border text-sm ${lockPeriod === v ? "bg-[#F3BA2F] text-[#0B0E11] border-[#F3BA2F]" : "bg-[#0B0E11] text-[#848E9C] border-[#2B3139] hover:border-[#3a4450] hover:text-white"}`}
              >
                {LOCK_LABEL[v]}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#848E9C] mt-2">{LOCK_APY_HINT[lockPeriod]}</p>
        </div>

        <div className="flex gap-2 mt-6">
          {needsApprove ? (
            <button onClick={handleApprove} disabled={isPending || isConfirming} className="flex-1 py-3.5 bg-[#F3BA2F] text-[#0B0E11] font-black rounded-xl hover:bg-[#D8A800] disabled:opacity-50">
              {isPending || isConfirming ? "กำลังทำรายการ..." : "1. Approve MGT"}
            </button>
          ) : (
            <button onClick={handleStake} disabled={isPending || isConfirming} className="flex-1 py-3.5 bg-[#F3BA2F] text-[#0B0E11] font-black rounded-xl hover:bg-[#D8A800] disabled:opacity-50">
              {isPending || isConfirming ? "กำลัง Stake..." : "2. Stake"}
            </button>
          )}
        </div>
        <p className="text-[11px] text-[#5E6673] text-center mt-2">ต้อง Approve ก่อน Stake ครั้งแรก — แต่ละครั้งจะ lock ตามระยะที่เลือก</p>
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, msg: "" })} title={modal.title}>
        <p className="text-sm text-[#EAECEF] break-words">{modal.msg}</p>
        <button onClick={() => setModal({ open: false, msg: "" })} className="mt-4 w-full py-2.5 bg-[#F3BA2F] text-[#0B0E11] rounded-xl font-black">ปิด</button>
      </Modal>
    </>
  );
}
