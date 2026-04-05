import { useParams } from "react-router-dom";
import { useReadContract, useWriteContract, useAccount, useConnect } from "wagmi";
import { useState } from "react";
import { injected } from "wagmi/connectors";
import { PAYMENT_CONTRACT, USDC_ADDRESS, arcTestnet } from "../config";

const PROFILE_ABI = [
  {
    type: "function",
    name: "getProfile",
    inputs: [{ name: "_wallet", type: "address" }],
    outputs: [
      { name: "name", type: "string" },
      { name: "description", type: "string" },
      { name: "active", type: "bool" },
      { name: "totalReceived", type: "uint256" },
    ],
    stateMutability: "view",
  },
] as const;

const USDC_ABI = [
  {
    type: "function",
    name: "approve",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
  },
] as const;

const PAYMENT_ABI = [
  {
    type: "function",
    name: "sendPayment",
    inputs: [
      { name: "_to", type: "address" },
      { name: "_amount", type: "uint256" },
      { name: "_message", type: "string" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
] as const;

export function PayPage() {
  const { address } = useParams<{ address: string }>();
  const { isConnected } = useAccount();
  const { connect } = useConnect();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"idle" | "approving" | "sending" | "done">("idle");

  const { data, isLoading, error } = useReadContract({
    address: PAYMENT_CONTRACT,
    abi: PROFILE_ABI,
    functionName: "getProfile",
    args: [address as `0x${string}`],
    chainId: arcTestnet.id,
  });

  const { writeContract: approve } = useWriteContract();
  const { writeContract: send } = useWriteContract();

  if (isLoading) return (
    <div className="pay-page">
      <div className="pay-card"><p>Loading...</p></div>
    </div>
  );

  if (error || !data) return (
    <div className="pay-page">
      <div className="pay-card"><p className="error">Profile not found.</p></div>
    </div>
  );

  const [name, description] = data as [string, string, boolean, bigint];

  async function handlePay() {
    if (!amount) return;
    const amountInUnits = BigInt(Math.floor(parseFloat(amount) * 1_000_000));
    setStep("approving");
    approve({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: "approve",
      args: [PAYMENT_CONTRACT, amountInUnits],
      chainId: arcTestnet.id,
    }, {
      onSuccess: () => {
        setStep("sending");
        send({
          address: PAYMENT_CONTRACT,
          abi: PAYMENT_ABI,
          functionName: "sendPayment",
          args: [address as `0x${string}`, amountInUnits, message],
          chainId: arcTestnet.id,
        }, {
          onSuccess: () => setStep("done"),
          onError: () => setStep("idle"),
        });
      },
      onError: () => setStep("idle"),
    });
  }

  return (
    <div className="pay-page">
      <div className="logo" style={{ textAlign: "center", marginBottom: "32px" }}>💧 Drip</div>
      <div className="pay-card">
        <div className="profile-header">
          <div className="avatar">{name?.[0]?.toUpperCase()}</div>
          <div>
            <h2>{name}</h2>
            <p className="muted">{description}</p>
          </div>
        </div>
        {step === "done" ? (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <p style={{ fontSize: "48px" }}>💧</p>
            <p className="success" style={{ fontSize: "18px" }}>Payment sent!</p>
          </div>
        ) : !isConnected ? (
          <button onClick={() => connect({ connector: injected(), chainId: arcTestnet.id })} className="btn-primary">
            Connect Wallet to Pay
          </button>
        ) : (
          <>
            <input
              placeholder="Amount in USDC (e.g. 1.00)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input"
              type="number"
              min="0"
              step="0.01"
            />
            <input
              placeholder="Message (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="input"
            />
            <button onClick={handlePay} disabled={step !== "idle"} className="btn-primary">
              {step === "approving" && "Approving..."}
              {step === "sending" && "Sending..."}
              {step === "idle" && `Send USDC to ${name}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
