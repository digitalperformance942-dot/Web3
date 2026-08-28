"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
// @ts-ignore
import { formatEther } from "viem";
import { MGT_STAKING_ABI, ADDRESSES } from "@/lib/config";
import StakeCard from "@/components/StakeCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";

export default function StakePage() {
  const { address, isConnected } = useAccount();
  const [refreshKey, setRefreshKey] = useState(0);

  const { data: userStakes } = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "getUserStakes",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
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

  const handleUnstake = async (stakeId: bigint) => {
    try {
      await writeContractAsync({
        address: ADDRESSES.MGT_STAKING,
        abi: MGT_STAKING_ABI,
        functionName: "unstake",
        args: [stakeId],
      });
      setRefreshKey((k) => k + 1);
    } catch (e) {
      console.error(e);
    }
  };

  const stakes = (userStakes as any[]) || [];

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <Navbar />

      {/* Header Stats */}
      <div className="max-w-5xl mx-auto px-4 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl shadow p-4 text-center">
            <p className="text-xs text-gray-500">APY ปัจจุบัน</p>
            <p className="text-2xl font-bold text-amber-600">{apyBps ? `${Number(apyBps) / 100}%` : "12%"}</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-4 text-center">
            <p className="text-xs text-gray-500">Total Staked (ทุก user)</p>
            <p className="text-2xl font-bold text-blue-600">{totalStaked ? Number(formatEther(totalStaked as bigint)).toFixed(2) : "0"} MGT</p>
          </div>
          <div className="bg-white rounded-2xl shadow p-4 text-center">
            <p className="text-xs text-gray-500">Stakes ของคุณ</p>
            <p className="text-2xl font-bold text-purple-600">{stakes.length}</p>
          </div>
        </div>
      </div>

      {!isConnected ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="text-5xl">🪙</div>
          <h2 className="text-xl font-bold text-gray-800">Stake MGT — ล็อก 30/90/120 วัน</h2>
          <p className="text-gray-500">เชื่อมกระเป๋าเพื่อเริ่ม Stake (รองรับ MetaMask, Trust Wallet, WalletConnect)</p>
          <ConnectButton />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StakeCard />

          {/* Dashboard — รายการ Stake */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-gray-800 mb-4">แดชบอร์ด — สถานะการ Stake ของคุณ</h3>
            {stakes.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">ยังไม่มีการ Stake — เริ่ม Stake ข้างซ้ายได้เลย</p>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-auto pr-1">
                {stakes.map((s: any) => {
                  const amount = formatEther(s.amount as bigint);
                  const lockLabel = s.lockPeriod === 1 ? "30 วัน" : s.lockPeriod === 2 ? "90 วัน" : "120 วัน";
                  const lockEnd = new Date(Number(s.lockEnd) * 1000);
                  const isActive = Number(s.status) === 0;
                  const canUnstake = isActive && Date.now() >= lockEnd.getTime();
                  const apy = Number(s.apyAtStake) / 100;
                  return (
                    <div key={String(s.id)} className="border border-gray-100 rounded-xl p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-mono text-sm font-bold">#{String(s.id)} — {amount} MGT</p>
                          <p className="text-xs text-gray-500">ล็อก {lockLabel} • APY {apy}% • ถึง {lockEnd.toLocaleDateString("th-TH")}</p>
                          <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                            {isActive ? "ACTIVE" : "UNSTAKED"}
                          </span>
                        </div>
                        {isActive && (
                          <button
                            onClick={() => handleUnstake(s.id as bigint)}
                            disabled={!canUnstake || isPending || isConfirming}
                            className={`px-4 py-2 rounded-xl text-sm font-bold ${canUnstake ? "bg-green-600 text-white hover:bg-green-700" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
                            title={canUnstake ? "ถอนต้น+ดอก" : "ยังไม่ครบกำหนดล็อก"}
                          >
                            {canUnstake ? "Unstake" : "ล็อกอยู่"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-gray-400 mt-4">ถอนได้เมื่อครบกำหนดล็อกเท่านั้น — ดอกคำนวณตามสัดส่วนวัน/365 (APY 12%)</p>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
