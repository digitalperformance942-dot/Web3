"use client";

import { createContext, useContext, ReactNode } from "react";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
// @ts-ignore
import { bsc, bscTestnet, hardhat } from "viem/chains";

type Web3ContextType = {
  address?: `0x${string}`;
  isConnected: boolean;
  chainId?: number;
  isCorrectChain: boolean;
  switchToBSC: () => void;
};

const Web3Context = createContext<Web3ContextType>({ isConnected: false, isCorrectChain: false, switchToBSC: () => {} });

export function Web3Provider({ children }: { children: ReactNode }) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  const isCorrectChain = chainId === bsc.id || chainId === bscTestnet.id || chainId === hardhat.id;

  const switchToBSC = () => {
    // default to testnet for dev
    switchChain({ chainId: bscTestnet.id });
  };

  return (
    <Web3Context.Provider value={{ address, isConnected, chainId, isCorrectChain, switchToBSC }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  return useContext(Web3Context);
}
