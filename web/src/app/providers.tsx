"use client";

import { WagmiProvider, createConfig, http } from "wagmi";
import { bsc, bscTestnet, hardhat } from "wagmi/chains";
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
  connectors: [
    ...getDefaultWallets({
      appName: "M5 Matrix",
      projectId: "YOUR_WALLETCONNECT_PROJECT_ID",
    }).map(({ connector }) => connector),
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
