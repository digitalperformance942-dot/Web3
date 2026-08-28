"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
// @ts-ignore
import { formatEther } from "viem";
import { MGT_STAKING_ABI, ADDRESSES } from "@/lib/config";
import StakeCard from "@/components/StakeCard";
import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";

export default function StakePage() {
  const { address, isConnected } = useAccount();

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
    } catch (e) {
      console.error(e);
    }
  };

  const stakes = (userStakes as any[]) || [];
  const activeStakes = stakes.filter((s: any) => Number(s.status) === 0);
  const stakedTotal = stakes.filter((s: any) => Number(s.status) === 0).reduce((acc: number, s: any) => acc + Number(formatEther(s.amount as bigint)), 0);
  // yield analytics mock: per day = stakedTotal * APY / 365
  const apy = apyBps ? Number(apyBps) / 100 : 12;
  const perDay = (stakedTotal * apy) / 100 / 365;
  const accumulated = perDay * 7; // mock 7 days

  return (
    <main className="min-h-screen bg-[#0B0E11] pb-6">
      <div className="max-w-6xl mx-auto px-3 md:px-6 pt-4">
        {/* Header Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="crypto-card p-3 md:p-4 text-center">
            <p className="text-[11px] text-[#848E9C]">APY ปัจจุบัน</p>
            <p className="text-xl font-black text-[#F3BA2F]">{apyBps ? `${Number(apyBps) / 100}%` : "12%"}</p>
          </div>
          <div className="crypto-card p-3 md:p-4 text-center">
            <p className="text-[11px] text-[#848E9C]">Total Staked</p>
            <p className="text-xl font-black text-white">{totalStaked ? Number(formatEther(totalStaked as bigint)).toFixed(2) : "0"} <span className="text-xs font-normal text-[#848E9C]">MGT</span></p>
          </div>
          <div className="crypto-card p-3 md:p-4 text-center">
            <p className="text-[11px] text-[#848E9C]">Stakes ของคุณ</p>
            <p className="text-xl font-black text-white">{stakes.length}</p>
          </div>
        </div>

        {/* Yield Analytics */}
        <div className="crypto-card p-4 mt-3">
          <h3 className="text-sm font-bold text-white">Yield Analytics</h3>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3">
              <p className="text-[11px] text-[#848E9C]">กำไรต่อวัน (est.)</p>
              <p className="text-lg font-black text-[#0ECB81]">+{perDay.toFixed(4)} MGT</p>
            </div>
            <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3">
              <p className="text-[11px] text-[#848E9C]">กำไรสะสม (7 วัน)</p>
              <p className="text-lg font-black text-white">+{accumulated.toFixed(4)} MGT</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-[#848E9C]"><span>ความคืบหน้า</span><span>{stakes.length > 0 ? `${Math.min(100, stakes.length * 10)}%` : "0%"}</span></div>
            <div className="mt-1 h-2 bg-[#0B0E11] rounded-full border border-[#2B3139] overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#F3BA2F] to-[#FFD76D]" style={{ width: `${stakes.length > 0 ? Math.min(100, stakes.length * 10) : 0}%` }} />
            </div>
          </div>
        </div>

        {!isConnected ? (
          <div className="crypto-card p-8 mt-3 flex flex-col items-center gap-3 text-center">
            <div className="w-12 h-12 rounded-full bg-[#F3BA2F] flex items-center justify-center text-[#0B0E11] text-xl">⬢</div>
            <h2 className="text-lg font-black text-white">Stake MGT — ล็อก 30/90/120 วัน</h2>
            <p className="text-xs text-[#848E9C]">เชื่อมกระเป๋าเพื่อเริ่ม Stake (MetaMask / WalletConnect)</p>
            <ConnectButton />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-3">
            <StakeCard />

            {/* Dashboard — รายการ Stake */}
            <div className="crypto-card p-5">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-white text-sm">แดชบอร์ด — สถานะการ Stake</h3>
                <span className="text-xs px-2 py-1 rounded-full bg-[#0B0E11] border border-[#2B3139] text-[#848E9C]">{activeStakes.length} active</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-2.5 text-center">
                  <p className="text-[11px] text-[#848E9C]">Available</p>
                  <p className="text-sm font-bold text-white">—</p>
                </div>
                <div className="bg-[#0B0E11] border border-[#F3BA2F]/30 rounded-xl p-2.5 text-center">
                  <p className="text-[11px] text-[#848E9C]">Staked</p>
                  <p className="text-sm font-bold text-[#F3BA2F]">{stakedTotal.toFixed(2)} MGT</p>
                </div>
                <div className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-2.5 text-center">
                  <p className="text-[11px] text-[#848E9C]">Active</p>
                  <p className="text-sm font-bold text-white">{activeStakes.length}</p>
                </div>
              </div>

              {stakes.length === 0 ? (
                <p className="text-sm text-[#848E9C] text-center py-8">ยังไม่มีการ Stake — เริ่ม Stake ได้เลย</p>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-auto pr-1">
                  {stakes.map((s: any) => {
                    const amount = formatEther(s.amount as bigint);
                    const lockLabel = s.lockPeriod === 1 ? "30 วัน" : s.lockPeriod === 2 ? "90 วัน" : "120 วัน";
                    const lockEnd = new Date(Number(s.lockEnd) * 1000);
                    const isActive = Number(s.status) === 0;
                    const canUnstake = isActive && Date.now() >= lockEnd.getTime();
                    const apy = Number(s.apyAtStake) / 100;
                    return (
                      <div key={String(s.id)} className="bg-[#0B0E11] border border-[#2B3139] rounded-xl p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-mono text-sm font-bold text-white">#{String(s.id)} — {amount} MGT</p>
                            <p className="text-xs text-[#848E9C]">ล็อก {lockLabel} • APY {apy}% • ถึง {lockEnd.toLocaleDateString("th-TH")}</p>
                            <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full border ${isActive ? "bg-[#0ECB81]/15 text-[#0ECB81] border-[#0ECB81]/30" : "bg-[#1E2329] text-[#848E9C] border-[#2B3139]"}`}>
                              {isActive ? "ACTIVE" : "UNSTAKED"}
                            </span>
                          </div>
                          {isActive && (
                            <button
                              onClick={() => handleUnstake(s.id as bigint)}
                              disabled={!canUnstake || isPending || isConfirming}
                              className={`px-4 py-2 rounded-xl text-xs font-black ${canUnstake ? "bg-[#0ECB81] text-white hover:bg-[#0abb76]" : "bg-[#1E2329] text-[#5E6673] border border-[#2B3139] cursor-not-allowed"}`}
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
              <p className="text-[11px] text-[#5E6673] mt-3">ถอนได้เมื่อครบกำหนดล็อกเท่านั้น — ดอกคำนวณตามสัดส่วนวัน/365 (APY {apy}%)</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
