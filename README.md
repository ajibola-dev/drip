# Drip — USDC Payment Links

Drip is a testnet prototype for shareable USDC payment links. A creator registers an on-chain profile for their wallet, shares a payment page for that address, and a payer can send USDC to them with an optional message — no account or sign-up required beyond a wallet.

**Live demo:** https://drip-wine-nine.vercel.app

> **Status:** testnet prototype. Drip runs against Arc Testnet (see [Contracts](#contracts)) and has not been audited. Do not use it with mainnet funds.

## How it works

1. **Connect a wallet** — the app uses an injected browser wallet via wagmi.
2. **Create a profile** — `createProfile(name, description)` registers a display name and description for your wallet address on the payment contract.
3. **Share your payment link** — your payment page lives at `/pay/:address`, e.g. `/pay/0xYourWalletAddress`. Anyone opening it sees your profile, fetched with `getProfile(wallet)`.
4. **Get paid in USDC** — the payer enters an amount and an optional message, approves the USDC spend (`approve` on the USDC token), then calls `sendPayment(to, amount, message)` on the payment contract.

Routes:

| Route | Purpose |
| --- | --- |
| `/` | Connect wallet, create/view your profile, send a payment |
| `/pay/:address` | Public payment page for a wallet address |

## Architecture / stack

- **React 19** + **TypeScript**, built with **Vite 8**
- **wagmi 3** + **viem 2** for wallet connection and contract calls
- **react-router-dom 7** for the `/` and `/pay/:address` routes
- **TanStack Query** (via wagmi) for on-chain read caching

Chain configuration lives in [`src/config.ts`](src/config.ts). Arc Testnet is the chain the UI uses; Ethereum Sepolia is also configured in wagmi but is not currently used by the interface.

## Contracts

All addresses below are on **Arc Testnet** (chain ID `5042002`, RPC `https://rpc.testnet.arc.network`, native currency USDC with 6 decimals), as configured in `src/config.ts`.

| Contract | Address |
| --- | --- |
| Payment contract (`PAYMENT_CONTRACT`) | `0xdF39b55DFc7a14185B31b4CeFB61141A3fbF62A6` |
| USDC (`USDC_ADDRESS`) | `0x3600000000000000000000000000000000000000` |

The frontend talks to the payment contract through a minimal ABI covering `createProfile`, `getProfile`, and `sendPayment`. Solidity source and deployment scripts are not currently in this repository (see [Limitations / roadmap](#limitations--roadmap)).

## Local setup

No environment variables are required — there is no `.env` file or `.env.example`; chain and contract configuration is in `src/config.ts`.

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build    # type-check (tsc -b) and build with Vite
npm run lint     # ESLint
npm run preview  # preview the production build
```

You will need a browser wallet (injected provider, e.g. MetaMask) with Arc Testnet USDC to create a profile or send a payment. There is currently no test suite.

## Project structure

```text
src/
  main.tsx               App entry, wagmi/query providers, routes
  App.tsx                Home page shell
  config.ts              Chain definitions and contract addresses
  components/
    CreateProfile.tsx    createProfile(name, description) form
    Profile.tsx          Shows the connected wallet's profile
    SendPayment.tsx      Approve + sendPayment flow from the home page
    PayPage.tsx          /pay/:address public payment page
```

## Limitations / roadmap

- **Testnet only, unaudited.** Arc Testnet prototype; no security audit has been performed.
- **No contract source in repo.** Solidity source, deployment scripts, and tests are not included yet — only the frontend and the deployed testnet addresses above.
- **No cross-chain bridging.** Circle CCTP bridging is not implemented; payments are same-chain on Arc Testnet. Ethereum Sepolia is configured in wagmi but unused by the UI.
- **Profile link text mismatch.** `Profile.tsx` displays `drip.app/{first 8 chars of address}`, which does not match the working `/pay/:address` route. Share the full `/pay/:address` URL instead. Fixing the displayed link is on the roadmap.
- **Injected wallets only.** No WalletConnect or embedded-wallet support yet.

Roadmap ideas: add contract source + tests, fix the profile link display, add WalletConnect, explore CCTP-based cross-chain payments, and a payment history view.

## Author

Built by **Ajibola Malik Olaleke** — https://devajibola.me · GitHub [@ajibola-dev](https://github.com/ajibola-dev)

Repository: https://github.com/ajibola-dev/drip
