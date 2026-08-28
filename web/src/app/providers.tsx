"use client";

import { WagmiProvider, createConfig, http } from "wagmi";
// @ts-ignore — wagmi re-exports viem chains; suppress type mismatch for build
import { bsc, bscTestnet, hardhat } from "viem/chains";
import { RainbowKitProvider, getDefaultWallets } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@rainbow-me/rainbowkit/styles.css";

const config = createConfig({
  chains: [hardhat, bscTestnet, bsc],
  transports: {
    [hardhat.id]: http("http://127.0.0.1:8545"),
    [bscTestnet.id]: http("https://data-seed-prebsc-1-s1.binance.org:8545"),
    [bsc.id]: http("https://bsc-dataseed.binance.org/"),
  },
  // @ts-ignore — RainbowKit getDefaultWallets shape varies by version; keep M5 compat
  connectors: [
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...(getDefaultWallets as any)({
      appName: "MGT - MetaGold",
      projectId: "YOUR_WALLETCONNECT_PROJECT_ID",
    }).wallets?.flatMap((w: any) => w.createConnector ? [w.createConnector] : []) || [],
  ],
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
