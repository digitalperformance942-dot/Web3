"use client";

import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { MGT_TOKEN_ABI, MGT_STAKING_ABI, ADDRESSES } from "@/lib/config";

/**
 * useMGTContract — Custom Hook สำหรับเรียก MGT Token + Staking
 * ตามสเปก mgt-frontend/src/hooks/useMGTContract.js
 */
export function useMGTContract() {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  const mgtBalance = useReadContract({
    address: ADDRESSES.MGT_TOKEN,
    abi: MGT_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const totalStaked = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "getTotalStaked",
    query: { enabled: true },
  });

  const apy = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "apyBps",
    query: { enabled: true },
  });

  const userStakes = useReadContract({
    address: ADDRESSES.MGT_STAKING,
    abi: MGT_STAKING_ABI,
    functionName: "getUserStakes",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const stake = (amount: bigint, lockPeriod: 1 | 2 | 3) =>
    writeContractAsync({ address: ADDRESSES.MGT_STAKING, abi: MGT_STAKING_ABI, functionName: "stake", args: [amount, lockPeriod] });

  const unstake = (stakeId: bigint) =>
    writeContractAsync({ address: ADDRESSES.MGT_STAKING, abi: MGT_STAKING_ABI, functionName: "unstake", args: [stakeId] });

  const approve = (amount: bigint) =>
    writeContractAsync({ address: ADDRESSES.MGT_TOKEN, abi: MGT_TOKEN_ABI, functionName: "approve", args: [ADDRESSES.MGT_STAKING, amount] });

  const setAPY = (newApyBps: number) =>
    writeContractAsync({ address: ADDRESSES.MGT_STAKING, abi: MGT_STAKING_ABI, functionName: "setAPY", args: [BigInt(newApyBps)] });

  return { mgtBalance, totalStaked, apy, userStakes, stake, unstake, approve, setAPY, address };
}
