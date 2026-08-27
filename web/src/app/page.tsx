"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { M5_MATRIX_ABI, MOCK_USDT_ABI, ADDRESSES } from "@/lib/config";
import { useState, useEffect } from "react";

export default function Home() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, data: txHash } = useWriteContract();
  const { isLoading: isTxLoading } = useWaitForTransactionReceipt({ hash: txHash });

  const [referrer, setReferrer] = useState("");
  const [activeTab, setActiveTab] = useState<"home" | "rank" | "node" | "referral" | "tasks">("home");

  // Read user data
  const { data: userCount } = useReadContract({
    address: ADDRESSES.M5_MATRIX,
    abi: M5_MATRIX_ABI,
    functionName: "getUserCount",
  });

  const { data: nodeCount } = useReadContract({
    address: ADDRESSES.M5_MATRIX,
    abi: M5_MATRIX_ABI,
    functionName: "getNodeCount",
  });

  const { data: contractBalance } = useReadContract({
    address: ADDRESSES.M5_MATRIX,
    abi: M5_MATRIX_ABI,
    functionName: "getBalance",
  });

  const { data: userData, refetch: refetchUser } = useReadContract({
    address: ADDRESSES.M5_MATRIX,
    abi: M5_MATRIX_ABI,
    functionName: "getUserByWallet",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: pendingRewards } = useReadContract({
    address: ADDRESSES.M5_MATRIX,
    abi: M5_MATRIX_ABI,
    functionName: "pendingRewards",
    args: address ? [BigInt(1)] : undefined, // TODO: use actual userId
    query: { enabled: !!address },
  });

  const { data: usdtBalance } = useReadContract({
    address: ADDRESSES.MOCK_USDT,
    abi: MOCK_USDT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // Refetch on tx success
  useEffect(() => {
    if (txHash && !isTxLoading) {
      refetchUser();
    }
  }, [txHash, isTxLoading, refetchUser]);

  // Register
  const handleRegister = async () => {
    try {
      const referrerAddr = referrer || "0x0000000000000000000000000000000000000000";
      await writeContractAsync({
        address: ADDRESSES.M5_MATRIX,
        abi: M5_MATRIX_ABI,
        functionName: "register",
        args: [referrerAddr as `0x${string}`],
      });
      refetchUser();
    } catch (err) {
      console.error("Register failed:", err);
    }
  };

  // Withdraw
  const handleWithdraw = async () => {
    try {
      await writeContractAsync({
        address: ADDRESSES.M5_MATRIX,
        abi: M5_MATRIX_ABI,
        functionName: "withdraw",
      });
      refetchUser();
    } catch (err) {
      console.error("Withdraw failed:", err);
    }
  };

  const formatUSDT = (val: bigint | undefined) => {
    if (!val) return "0";
    return (Number(val) / 1e18).toFixed(2);
  };

  const isRegistered = userData?.isRegistered;

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="flex justify-between items-center p-4 bg-white shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">M5 Matrix</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">TH</span>
          <ConnectButton />
        </div>
      </header>

      {/* Not Connected */}
      {!isConnected && (
        <div className="flex flex-col items-center justify-center min-h-[80vh] gap-6">
          <div className="text-6xl">🔗</div>
          <h2 className="text-2xl font-bold text-gray-800">ยินดีต้อนรับสู่ M5 Matrix</h2>
          <p className="text-gray-500">เชื่อมต่อกระเป๋าเพื่อเริ่มใช้งาน</p>
          <ConnectButton />
        </div>
      )}

      {/* Connected */}
      {isConnected && (
        <div className="max-w-lg mx-auto p-4">
          {/* Not Registered */}
          {!isRegistered && (
            <div className="bg-white rounded-2xl shadow-lg p-6 mt-4">
              <h2 className="text-xl font-bold text-center mb-4">สมัครสมาชิก M5 Matrix</h2>
              <p className="text-gray-500 text-sm text-center mb-4">
                เข้าร่วมระบบ — ไม่ต้องมีคนกลาง ไม่เสีย gas
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  รหัสผู้ชวนreferrer (ถ้ามี)
                </label>
                <input
                  type="text"
                  value={referrer}
                  onChange={(e) => setReferrer(e.target.value)}
                  placeholder="เช่น 0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">ใช้รหัสจากลิงก์แนะนำเพื่อรับสิทธิ์พิเศษ</p>
              </div>
              <button
                onClick={handleRegister}
                disabled={isTxLoading}
                className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50"
              >
                {isTxLoading ? "กำลังทำรายการ..." : "เข้าร่วมเลย"}
              </button>
              <p className="text-xs text-gray-400 text-center mt-3">
                การเข้าร่วมถือว่าคุณยอมรับข้อตกลงและเงื่อนไข
              </p>
            </div>
          )}

          {/* Dashboard */}
          {isRegistered && (
            <>
              {/* User Info Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6 mt-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">Dashboard</h2>
                    <p className="text-sm text-gray-500">{address?.slice(0, 6)}...{address?.slice(-4)}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                      Rank {Number(userData?.currentRank || 0)}
                    </span>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-blue-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">USDT Balance</p>
                    <p className="text-lg font-bold text-blue-600">{formatUSDT(usdtBalance)}</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">Pending Rewards</p>
                    <p className="text-lg font-bold text-green-600">{formatUSDT(pendingRewards)}</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">Total Nodes</p>
                    <p className="text-lg font-bold text-purple-600">{String(userData?.totalNodes || 0)}</p>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-3 text-center">
                    <p className="text-xs text-gray-500">Total Earned</p>
                    <p className="text-lg font-bold text-orange-600">{formatUSDT(userData?.totalEarned)}</p>
                  </div>
                </div>

                {/* Active Node */}
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <p className="text-xs text-gray-500">Active Node</p>
                  <p className="font-mono text-sm">#{String(userData?.activeNodeId || 0)}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={handleWithdraw}
                    disabled={isTxLoading || !pendingRewards || pendingRewards === 0n}
                    className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 disabled:opacity-50"
                  >
                    {isTxLoading ? "กำลังทำรายการ..." : "ถอนเงิน"}
                  </button>
                </div>
              </div>

              {/* Matrix Stats */}
              <div className="bg-white rounded-2xl shadow-lg p-4 mt-4">
                <h3 className="font-bold text-gray-800 mb-3">📊 สถิติระบบ</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Users</span>
                    <span className="font-bold">{String(userCount || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nodes</span>
                    <span className="font-bold">{String(nodeCount || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Contract Balance</span>
                    <span className="font-bold">{formatUSDT(contractBalance)} USDT</span>
                  </div>
                </div>
              </div>

              {/* Rank Progress */}
              <div className="bg-white rounded-2xl shadow-lg p-4 mt-4">
                <h3 className="font-bold text-gray-800 mb-3">🏆 Rank Progress</h3>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rank) => (
                    <div
                      key={rank}
                      className={`flex-1 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        rank <= Number(userData?.currentRank || 0)
                          ? "bg-blue-500 text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {rank}
                    </div>
                  ))}
                </div>
              </div>

              {/* Referral Link */}
              <div className="bg-white rounded-2xl shadow-lg p-4 mt-4 mb-20">
                <h3 className="font-bold text-gray-800 mb-3">🔗 ลิงก์แนะนำ</h3>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={`${typeof window !== "undefined" ? window.location.origin : ""}?ref=${address}`}
                    className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(`${window.location.origin}?ref=${address}`)}
                    className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-200"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Bottom Nav */}
          {isRegistered && (
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
              <div className="max-w-lg mx-auto flex justify-around">
                {[
                  { id: "home" as const, icon: "🏠", label: "หน้าหลัก" },
                  { id: "rank" as const, icon: "📊", label: "อันดับ" },
                  { id: "node" as const, icon: "➕", label: "" },
                  { id: "referral" as const, icon: "👥", label: "แนะนำ" },
                  { id: "tasks" as const, icon: "📋", label: "ภารกิจ" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center py-1 px-3 rounded-lg ${
                      activeTab === tab.id ? "text-blue-600" : "text-gray-400"
                    }`}
                  >
                    <span className="text-xl">{tab.icon}</span>
                    {tab.label && <span className="text-xs">{tab.label}</span>}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </div>
      )}
    </main>
  );
}
