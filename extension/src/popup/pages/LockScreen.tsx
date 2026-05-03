import { useState } from "react";
import { sendMessage } from "../hooks/useMessage";
import type { WalletState } from "../../shared/types";

interface Props {
  onUnlocked: (state: WalletState) => void;
}

export function LockScreen({ onUnlocked }: Props) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUnlock() {
    setError("");
    setLoading(true);
    const res = await sendMessage<WalletState>({ type: "UNLOCK", payload: { password } });
    if (res.ok && res.data) {
      onUnlocked(res.data);
    } else {
      setError(res.error ?? "Wrong password");
    }
    setLoading(false);
  }

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", background: "#08080f", overflow: "hidden", padding: "28px 24px" }}>
      {/* Floating orbs */}
      <div className="orb orb-v anim-float-orb"  style={{ top: -40, right: -30 }} />
      <div className="orb orb-c anim-float-orb2" style={{ bottom: 60, left: -50 }} />

      <div className="anim-bounce-in" style={{ width: "100%", textAlign: "center", position: "relative", zIndex: 10 }}>

        {/* Lock icon */}
        <div style={{ position: "relative", width: 76, height: 76, margin: "0 auto 20px" }}>
          {/* Ping ring */}
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px solid rgba(124,58,237,0.4)", animation: "ping 2.5s ease-out infinite" }} />
          <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "linear-gradient(135deg, rgba(124,58,237,0.14), rgba(6,182,212,0.06))", border: "1px solid rgba(124,58,237,0.28)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 48px rgba(124,58,237,0.18)" }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
          </div>
        </div>

        <div className="logo-text" style={{ fontSize: 30, marginBottom: 6 }}>VEIL</div>
        <div style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 32, letterSpacing: "0.01em" }}>Enter password to unlock</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
            autoFocus
            className="veil-input"
            style={{ textAlign: "center", letterSpacing: "0.05em" }}
          />
          {error && <div className="tx-err">{error}</div>}
          <button onClick={handleUnlock} disabled={loading} className="btn-v">
            {loading ? <><div className="spinner anim-spin" />Unlocking…</> : "Unlock Wallet"}
          </button>
        </div>

        <div style={{ marginTop: 24, fontSize: 11, color: "var(--text-3)" }}>
          Wallet auto-locks after 15 minutes of inactivity
        </div>
      </div>
    </div>
  );
}

