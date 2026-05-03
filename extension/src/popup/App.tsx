import { useEffect, useState } from "react";
import { sendMessage } from "./hooks/useMessage";
import type { WalletState } from "../shared/types";
import { LockScreen } from "./pages/LockScreen";
import { CreateWallet } from "./pages/CreateWallet";
import { Home } from "./pages/Home";

export default function App() {
  const [state, setState] = useState<WalletState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sendMessage({ type: "GET_STATE", payload: undefined })
      .then((res) => {
        if (res.ok) setState(res.data as WalletState);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", height: "100%", background: "#08080f", overflow: "hidden" }}>
        <div className="orb orb-v anim-float-orb"  style={{ top: -60, left: -40 }} />
        <div className="orb orb-c anim-float-orb2" style={{ bottom: -40, right: -30 }} />
        <div style={{ textAlign: "center", position: "relative", zIndex: 10 }} className="anim-fade-scale">
          {/* Shield icon */}
          <div style={{ width: 60, height: 60, borderRadius: 20, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.28)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="M9 12l2 2 4-4"/>
            </svg>
          </div>
          <div className="logo-text" style={{ marginBottom: 20 }}>VEIL</div>
          <div className="spinner anim-spin" style={{ margin: "0 auto" }} />
        </div>
      </div>
    );
  }

  if (!state?.hasWallet) return <CreateWallet onCreated={setState} />;
  if (!state?.isUnlocked) return <LockScreen onUnlocked={setState} />;
  return <Home state={state} onStateChange={setState} />;
}

