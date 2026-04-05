import { useState } from "react";
import { useWriteContract } from "wagmi";
import { PAYMENT_CONTRACT, USDC_ADDRESS, arcTestnet } from "../config";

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

export function SendPayment() {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"idle" | "approving" | "sending" | "done">("idle");

  const { writeContract: approve } = useWriteContract();
  const { writeContract: send } = useWriteContract();

  async function handleSend() {
    if (!to || !amount) return;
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
          args: [to as `0x${string}`, amountInUnits, message],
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
    <div className="card">
      <h2>Send Payment</h2>
      <input
        placeholder="Recipient address (0x...)"
        value={to}
        onChange={(e) => setTo(e.target.value)}
        className="input"
      />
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
      <button
        onClick={handleSend}
        disabled={step !== "idle"}
        className="btn-primary"
      >
        {step === "approving" && "Approving USDC..."}
        {step === "sending" && "Sending..."}
        {step === "done" && "✅ Sent!"}
        {step === "idle" && "Send USDC"}
      </button>
      {step === "done" && (
        <p className="success">Payment sent successfully!</p>
      )}
    </div>
  );
}
