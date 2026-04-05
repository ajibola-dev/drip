import { useReadContract } from "wagmi";
import { PAYMENT_CONTRACT, arcTestnet } from "../config";

const ABI = [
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

export function Profile({ address, onHasProfile }: { address: string, onHasProfile: (has: boolean) => void }) {
  const { data, isLoading, error } = useReadContract({
    address: PAYMENT_CONTRACT,
    abi: ABI,
    functionName: "getProfile",
    args: [address as `0x${string}`],
    chainId: arcTestnet.id,
  });

if (data) onHasProfile(true);

  if (isLoading) return <div className="card"><p>Loading profile...</p></div>;
  if (error) return (
    <div className="card">
      <p className="muted">No profile yet. Create one below!</p>
    </div>
  );

  const [name, description, active, totalReceived] = data as [string, string, boolean, bigint];

  return (
    <div className="card profile-card">
      <div className="profile-header">
        <div className="avatar">{name?.[0]?.toUpperCase()}</div>
        <div>
          <h2>{name}</h2>
          <p className="muted">{description}</p>
        </div>
      </div>
      <div className="stats">
        <div className="stat">
          <span className="stat-label">Status</span>
          <span className={active ? "badge-green" : "badge-red"}>
            {active ? "Active" : "Inactive"}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Total Received</span>
          <span className="stat-value">
            {(Number(totalReceived) / 1_000_000).toFixed(2)} USDC
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Payment Link</span>
          <span className="stat-value link">
            drip.app/{address?.slice(0, 8)}
          </span>
        </div>
      </div>
    </div>
  );
}
