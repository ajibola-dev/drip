import { useState } from "react";
import { useWriteContract } from "wagmi";
import { PAYMENT_CONTRACT, arcTestnet } from "../config";

const ABI = [
  {
    type: "function",
    name: "createProfile",
    inputs: [
      { name: "_name", type: "string" },
      { name: "_description", type: "string" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
] as const;

export function CreateProfile() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  function handleSubmit() {
    if (!name || !description) return;
    writeContract({
      address: PAYMENT_CONTRACT,
      abi: ABI,
      functionName: "createProfile",
      args: [name, description],
      chainId: arcTestnet.id,
    });
  }

  return (
    <div className="card">
      <h2>Create Payment Profile</h2>
      <input
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="input"
      />
      <input
        placeholder="Short description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="input"
      />
      <button onClick={handleSubmit} disabled={isPending} className="btn-primary">
        {isPending ? "Creating..." : "Create Profile"}
      </button>
      {isSuccess && <p className="success">✅ Profile created!</p>}
      {error && <p className="error">❌ {error.message}</p>}
    </div>
  );
}
