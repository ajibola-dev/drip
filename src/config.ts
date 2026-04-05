import { createConfig, http } from "wagmi";
import { sepolia } from "wagmi/chains";
import { defineChain } from "viem";

export const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 6 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } },
});

export const USDC_ADDRESS = "0x3600000000000000000000000000000000000000" as const;
export const PAYMENT_CONTRACT = "0xdF39b55DFc7a14185B31b4CeFB61141A3fbF62A6" as const;

export const config = createConfig({
  chains: [arcTestnet, sepolia],
  transports: {
    [arcTestnet.id]: http(),
    [sepolia.id]: http(),
  },
});
