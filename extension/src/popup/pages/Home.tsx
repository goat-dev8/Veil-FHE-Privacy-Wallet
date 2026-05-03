import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { formatEther } from "viem";
import { sendMessage } from "../hooks/useMessage";
import type { WalletState, ActivityItem } from "../../shared/types";
import { CHAINS, type SupportedChainId } from "../../shared/constants";

interface Props {
  state: WalletState;
  onStateChange: (s: WalletState) => void;
}

type Tab = "home" | "shield" | "send" | "receive" | "history" | "settings";

// ─── SVG Icons ───────────────────────────────────────────────────────────────

function IconEyeOff({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

function IconEye({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────

interface ConfirmModalProps {
  title: string;
  rows: [string, string][];
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  danger?: boolean;
}

function ConfirmModal({ title, rows, confirmLabel, onConfirm, onCancel, loading, danger }: ConfirmModalProps) {
  return createPortal(
    <div className="confirm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="confirm-sheet">
        <div className="confirm-title">{title}</div>
        <div className="confirm-rows">
          {rows.map(([label, value]) => (
            <div className="confirm-row" key={label}>
              <span className="confirm-row-label">{label}</span>
              <span className="confirm-row-value">{value}</span>
            </div>
          ))}
        </div>
        <div className="confirm-btns">
          <button className="confirm-cancel" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={`confirm-ok${danger ? " danger" : ""}`} onClick={onConfirm} disabled={loading}>
            {loading ? <><div className="spinner anim-spin" />Confirming…</> : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── SVG Icons ───────────────────────────────────────────────────────────────

function IconHome({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H15v-5h-6v5H4a1 1 0 01-1-1V9.5z"/>
    </svg>
  );
}

function IconShield({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  );
}

function IconSend({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2L11 13"/>
      <path d="M22 2L15 22l-4-9-9-4 20-7z"/>
    </svg>
  );
}

function IconReceive({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14"/>
      <path d="M5 12l7 7 7-7"/>
      <path d="M3 20h18"/>
    </svg>
  );
}

function IconSettings({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  );
}

function IconCopy({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
    </svg>
  );
}

function IconCheck({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function IconRefresh({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"/>
      <polyline points="1 20 1 14 7 14"/>
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
    </svg>
  );
}

function IconLock({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
    </svg>
  );
}

function IconHistory({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="12 8 12 12 14 14"/>
      <path d="M3.05 11a9 9 0 1 0 .5-3M3 4v4h4"/>
    </svg>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function Home({ state, onStateChange }: Props) {
  const [tab, setTab] = useState<Tab>("home");
  const [balances, setBalances] = useState<any>(null);
  const [loadingBal, setLoadingBal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [balError, setBalError] = useState("");
  const [privacyMode, setPrivacyMode] = useState(false);

  useEffect(() => { loadBalances(); }, [state.chainId]);

  // Auto-refresh balances every 30 seconds while popup is open
  useEffect(() => {
    const interval = setInterval(() => {
      // Only refresh if not already loading and on home tab
      if (!loadingBal) loadBalances();
    }, 30_000);
    return () => clearInterval(interval);
  }, [loadingBal, state.chainId]);

  async function loadBalances() {
    setLoadingBal(true);
    setBalError("");
    const res = await sendMessage({ type: "GET_BALANCES", payload: undefined });
    if (res.ok) setBalances(res.data);
    else setBalError(res.error ?? "Failed to load balances");
    setLoadingBal(false);
  }

  async function handleLock() {
    await sendMessage({ type: "LOCK", payload: undefined });
    onStateChange({ ...state, isUnlocked: false });
  }

  async function handleChainSwitch(chainId: SupportedChainId) {
    const res = await sendMessage<{ chainId: SupportedChainId }>({ type: "SWITCH_CHAIN", payload: { chainId } });
    if (res.ok) onStateChange({ ...state, chainId });
  }

  async function copyAddress() {
    if (state.account?.address) {
      await navigator.clipboard.writeText(state.account.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const address = state.account?.address ?? "";
  const shortAddr = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";

  const NAV_ITEMS: { id: Tab; label: string; Icon: React.FC<{ size?: number }> }[] = [
    { id: "home",    label: "Home",    Icon: IconHome },
    { id: "shield",  label: "Shield",  Icon: IconShield },
    { id: "send",    label: "Send",    Icon: IconSend },
    { id: "receive", label: "Receive", Icon: IconReceive },
    { id: "history", label: "History", Icon: IconHistory },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#08080f", position: "relative" }}>
      {/* Subtle bg orb (dim) */}
      <div className="orb orb-v" style={{ top: -80, right: -60, opacity: 0.08, animation: "none" }} />

      {/* ── Header ───────────────────────────────────────────── */}
      <div style={{ padding: "12px 16px 10px", borderBottom: "1px solid var(--border)", position: "relative", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* Logo */}
          <div className="logo-text" style={{ fontSize: 20 }}>VEIL</div>

          {/* Right: chain + privacy + lock */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select
              value={state.chainId}
              onChange={(e) => handleChainSwitch(Number(e.target.value) as SupportedChainId)}
              className="chain-sel"
            >
              {(Object.keys(CHAINS) as unknown as SupportedChainId[]).map((id) => (
                <option key={id} value={id}>{CHAINS[id].shortName}</option>
              ))}
            </select>
            <button
              onClick={() => setPrivacyMode(p => !p)}
              title={privacyMode ? "Show balances" : "Hide balances"}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, borderRadius: 10, background: privacyMode ? "rgba(124,58,237,0.18)" : "rgba(255,255,255,0.05)", border: `1px solid ${privacyMode ? "rgba(124,58,237,0.5)" : "var(--border)"}`, cursor: "pointer", transition: "all 0.2s", color: privacyMode ? "#a78bfa" : "var(--text-3)" }}
            >
              {privacyMode ? <IconEyeOff size={14} /> : <IconEye size={14} />}
            </button>
            <button
              onClick={() => setTab("settings")}
              title="Settings"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, borderRadius: 10, background: tab === "settings" ? "rgba(124,58,237,0.18)" : "rgba(255,255,255,0.05)", border: `1px solid ${tab === "settings" ? "rgba(124,58,237,0.5)" : "var(--border)"}`, cursor: "pointer", transition: "all 0.2s", color: tab === "settings" ? "#a78bfa" : "var(--text-3)" }}
            >
              <IconSettings size={14} />
            </button>
            <button onClick={handleLock} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", cursor: "pointer", transition: "all 0.2s", color: "var(--text-3)" }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)")}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
              <IconLock />
            </button>
          </div>
        </div>

        {/* Address row */}
        <button className="addr-pill" onClick={copyAddress} style={{ marginTop: 6 }}>
          <span style={{ color: "var(--text-3)" }}>{shortAddr}</span>
          {copied ? <IconCheck /> : <IconCopy />}
        </button>
        {copied && <span style={{ fontSize: 10, color: "#22c55e", marginLeft: 6, transition: "all 0.2s" }}>Copied!</span>}
      </div>

      {/* ── Content ──────────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", position: "relative", zIndex: 10 }} key={tab} className="anim-slide-up">
        {tab === "home"     && <HomeTab     balances={balances} loading={loadingBal} onRefresh={loadBalances} error={balError} chainId={state.chainId as SupportedChainId} privacyMode={privacyMode} />}
        {tab === "shield"   && <ShieldTab   state={state} onDone={loadBalances} />}
        {tab === "send"     && <SendTab     state={state} onDone={loadBalances} />}
        {tab === "receive"  && <ReceiveTab  state={state} />}
        {tab === "history"  && <HistoryTab  chainId={state.chainId as SupportedChainId} />}
        {tab === "settings" && <SettingsTab state={state} />}
      </div>

      {/* ── Bottom nav ───────────────────────────────────────── */}
      <div className="nav-bar">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button key={id} className={`nav-btn ${tab === id ? "on" : ""}`} onClick={() => setTab(id)}>
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Home tab ────────────────────────────────────────────────────────────────

function HomeTab({ balances, loading, onRefresh, error, chainId, privacyMode }: { balances: any; loading: boolean; onRefresh: () => void; error: string; chainId: SupportedChainId; privacyMode: boolean }) {
  const [revealed,  setRevealed]  = useState<{ sETH?: string; sUSDC?: string }>({});
  const [revealing, setRevealing] = useState<{ sETH?: boolean; sUSDC?: boolean }>({});

  async function handleReveal(token: "sETH" | "sUSDC") {
    const ctHash = balances?.[token]?.ctHash;
    if (!ctHash || ctHash === "0x0000000000000000000000000000000000000000000000000000000000000000") return;
    setRevealing(p => ({ ...p, [token]: true }));
    const res = await sendMessage<{ plaintext: string }>({ type: "DECRYPT_BALANCE", payload: { ctHash, token } });
    if (res.ok && res.data) {
      const val = BigInt(res.data.plaintext);
      setRevealed(p => ({
        ...p,
        // FHERC20NativeWrapper stores ETH at 6-decimal precision (rate=1e12):
        // 1 ETH (1e18 wei) → 1_000_000 encrypted units → display as "1.000000"
        [token]: (Number(val) / 1e6).toFixed(token === "sETH" ? 6 : 2),
      }));
    }
    setRevealing(p => ({ ...p, [token]: false }));
  }

  const rawEth = balances?.eth ? BigInt(balances.eth) : 0n;
  const ethDisplay = rawEth > 0n
    ? parseFloat(formatEther(rawEth)).toFixed(4)
    : "0.0000";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Section header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <span className="section-label">Portfolio</span>
        <button onClick={onRefresh} disabled={loading} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: loading ? "var(--text-3)" : "var(--violet-l)", background: "none", border: "none", cursor: "pointer", padding: "4px 8px", borderRadius: 8, transition: "all 0.2s" }}>
          <span style={{ display: "inline-block", animation: loading ? "spin 0.7s linear infinite" : "none" }}>
            <IconRefresh size={12} />
          </span>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="tx-err" style={{ fontSize: 11, wordBreak: "break-all" }}>⚠ {error}</div>
      )}

      {/* ETH balance — prominent */}
      <div className="bal-row" style={{ padding: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="tok-icon" style={{ background: "linear-gradient(135deg, #627EEA, #2647DC)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M11.944 17.97L4.58 13.62 11.943 24l7.37-10.38-7.372 4.35h.003zM12.056 0L4.69 12.223l7.365 4.354 7.365-4.35L12.056 0z"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>Ethereum</div>
            <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 1 }}>ETH</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", fontVariantNumeric: "tabular-nums" }}>
            {loading ? <span style={{ color: "var(--text-3)" }}>…</span> : privacyMode ? <span style={{ color: "var(--text-3)", letterSpacing: 3 }}>••••</span> : ethDisplay}
          </div>
          <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 1 }}>ETH · <span style={{ color: "#4ade80", fontWeight: 700 }}>Public</span></div>
        </div>
      </div>

      {/* Shielded ETH */}
      <div className="bal-row fhe">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="tok-icon" style={{ background: "linear-gradient(135deg, #06b6d4, #7c3aed)", fontSize: 10 }}>FHE</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>sETH</span>
              <span className="fhe-badge">FHE</span>
            </div>
            <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 1 }}>Shielded Ether</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          {privacyMode ? (
            <div style={{ fontSize: 15, color: "var(--text-3)", letterSpacing: 3 }}>••••</div>
          ) : revealing.sETH ? (
            <div className="shimmer-enc">decrypting…</div>
          ) : revealed.sETH != null ? (
            <>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#67e8f9" }}>
                {revealed.sETH} <span style={{ fontSize: 10 }}>sETH</span>
              </div>
              <button onClick={() => setRevealed(p => ({ ...p, sETH: undefined }))} style={{ fontSize: 10, color: "var(--text-3)", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 2 }}>
                Hide ▲
              </button>
            </>
          ) : (
            <>
              <div className="shimmer-enc">{loading ? "…" : "🔒 encrypted"}</div>
              <button onClick={() => handleReveal("sETH")} style={{ fontSize: 10, fontWeight: 700, color: "#06b6d4", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 2, display: "block" }}>
                Reveal →
              </button>
            </>
          )}
          <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 2 }}>sETH · <span style={{ color: "#a78bfa", fontWeight: 700 }}>Encrypted</span></div>
        </div>
      </div>

      {/* Shielded USDC */}
      <div className="bal-row fhe">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="tok-icon" style={{ background: "linear-gradient(135deg, #06b6d4, #7c3aed)", fontSize: 10 }}>FHE</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>sUSDC</span>
              <span className="fhe-badge">FHE</span>
            </div>
            <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 1 }}>Shielded USDC</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          {privacyMode ? (
            <div style={{ fontSize: 15, color: "var(--text-3)", letterSpacing: 3 }}>••••</div>
          ) : revealing.sUSDC ? (
            <div className="shimmer-enc">decrypting…</div>
          ) : revealed.sUSDC != null ? (
            <>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#67e8f9" }}>
                {revealed.sUSDC} <span style={{ fontSize: 10 }}>sUSDC</span>
              </div>
              <button onClick={() => setRevealed(p => ({ ...p, sUSDC: undefined }))} style={{ fontSize: 10, color: "var(--text-3)", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 2 }}>
                Hide ▲
              </button>
            </>
          ) : (
            <>
              <div className="shimmer-enc">{loading ? "…" : "🔒 encrypted"}</div>
              <button onClick={() => handleReveal("sUSDC")} style={{ fontSize: 10, fontWeight: 700, color: "#06b6d4", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 2, display: "block" }}>
                Reveal →
              </button>
            </>
          )}
          <div style={{ fontSize: 10, color: "var(--text-3)", marginTop: 2 }}>sUSDC · <span style={{ color: "#a78bfa", fontWeight: 700 }}>Encrypted</span></div>
        </div>
      </div>

      {/* Info note */}
      <div style={{ marginTop: 6, padding: "10px 14px", background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.14)", borderRadius: 12, fontSize: 11, color: "var(--text-3)", lineHeight: 1.5 }}>
        🔐 Shielded balances are encrypted on-chain. Only you can decrypt them using your view key.
      </div>
    </div>
  );
}

// ─── History tab ──────────────────────────────────────────────────────────────

function HistoryTab({ chainId }: { chainId: SupportedChainId }) {
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<"all" | "shield" | "unshield" | "send">("all");

  async function fetchActivity() {
    const res = await sendMessage({ type: "GET_ACTIVITY", payload: undefined });
    if (res.ok && res.data) setActivity(res.data as ActivityItem[]);
  }

  useEffect(() => {
    setLoading(true);
    fetchActivity().finally(() => setLoading(false));
  }, []);

  // Poll every 5 seconds to catch pending→confirmed transitions
  useEffect(() => {
    const hasPending = activity.some(tx => tx.status === "pending");
    if (!hasPending) return;
    const interval = setInterval(fetchActivity, 5_000);
    return () => clearInterval(interval);
  }, [activity]);

  const filtered = filter === "all"
    ? activity
    : activity.filter(tx =>
        filter === "send"
          ? tx.type === "withdraw" || tx.type === "privateSend"
          : tx.type === filter
      );

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all",      label: "All" },
    { key: "shield",   label: "Encrypt" },
    { key: "unshield", label: "Decrypt" },
    { key: "send",     label: "Send" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="section-label">Transaction History</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {activity.some(tx => tx.status === "pending") && (
            <span style={{ fontSize: 10, color: "#f59e0b", display: "flex", alignItems: "center", gap: 4 }}>
              <div className="spinner anim-spin" style={{ width: 8, height: 8, borderWidth: 1.5 }} />
              Pending…
            </span>
          )}
          {activity.length > 0 && (
            <span style={{ fontSize: 10, color: "var(--text-3)" }}>{activity.length} txns</span>
          )}
        </div>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: 6 }}>
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20, border: "1px solid",
              background: filter === f.key ? "rgba(124,58,237,0.18)" : "rgba(255,255,255,0.04)",
              borderColor: filter === f.key ? "rgba(124,58,237,0.55)" : "var(--border)",
              color: filter === f.key ? "#a78bfa" : "var(--text-3)",
              cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
            }}
          >{f.label}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 24, color: "var(--text-3)", fontSize: 12 }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={{ marginTop: 8, padding: "28px 16px", textAlign: "center", color: "var(--text-3)", fontSize: 12, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", lineHeight: 1.8 }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
          {filter === "all" ? "No transactions yet.\nShield ETH to get started." : `No ${filter} transactions yet.`}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filtered.map(tx => (
            <ActivityRow key={tx.id} tx={tx} chainId={chainId} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Activity helpers ────────────────────────────────────────────────────────────

function formatTimeAgo(ts: number): string {
  const d = Date.now() - ts;
  if (d < 60_000)     return "just now";
  if (d < 3_600_000)  return `${Math.floor(d / 60_000)}m ago`;
  if (d < 86_400_000) return `${Math.floor(d / 3_600_000)}h ago`;
  return `${Math.floor(d / 86_400_000)}d ago`;
}

const TX_ICON: Record<string, string> = {
  shield: "🔒", unshield: "🔓", privateSend: "✉️", withdraw: "↗", receive: "↙",
};
const TX_LABEL: Record<string, string> = {
  shield: "Shield", unshield: "Unshield", privateSend: "Private Send", withdraw: "Send ETH", receive: "Receive",
};

function ActivityRow({ tx, chainId }: { tx: ActivityItem; chainId: SupportedChainId }) {
  const explorerUrl = CHAINS[chainId]?.explorerUrl ?? "";
  const statusBadge = tx.status === "pending"
    ? <span style={{ fontSize: 10, color: "#f59e0b", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 6, padding: "1px 5px" }}>Pending</span>
    : tx.status === "failed"
    ? <span style={{ fontSize: 10, color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 6, padding: "1px 5px" }}>Failed</span>
    : null;

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 14 }}>{TX_ICON[tx.type] ?? "·"}</span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            {TX_LABEL[tx.type] ?? tx.type}
            {statusBadge}
          </div>
          <div style={{ fontSize: 10, color: "var(--text-3)" }}>{formatTimeAgo(tx.timestamp)}</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {tx.amount && (
          <span style={{ fontSize: 11, color: "var(--text-2)", fontFamily: "monospace" }}>
            {tx.amount} {tx.token}
          </span>
        )}
        {explorerUrl && tx.txHash && (
          <a
            href={`${explorerUrl}/tx/${tx.txHash}`}
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: 11, color: "#8b5cf6", textDecoration: "none", fontWeight: 700, padding: "2px 7px", borderRadius: 6, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.25)" }}
          >
            ↗
          </a>
        )}
      </div>
    </div>
  );
}

// ─── Shield tab ──────────────────────────────────────────────────────────────

function ShieldTab({ state, onDone }: { state: WalletState; onDone: () => void }) {
  const [mode, setMode] = useState<"shield" | "unshield">("shield");
  const [token, setToken] = useState<"ETH" | "USDC">("ETH");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");
  const [balances, setBalances] = useState<any>(null);
  const [confirming, setConfirming] = useState(false);
  const [gasFee, setGasFee] = useState<string | null>(null);

  useEffect(() => {
    sendMessage({ type: "GET_BALANCES", payload: undefined }).then(res => {
      if (res.ok) setBalances(res.data);
    });
  }, []);

  const ethBalance = balances?.eth ? parseFloat(formatEther(BigInt(balances.eth))) : 0;

  const PCT_OPTS = [25, 50, 75, 100] as const;
  function applyPct(pct: number) {
    if (mode === "shield" && token === "ETH") {
      const val = ((ethBalance * pct) / 100);
      setAmount(val > 0 ? val.toFixed(6) : "");
    }
  }

  async function handleShield() {
    setError(""); setTxHash("");
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) { setError("Enter a valid amount"); return; }
    const gasRes = await sendMessage<{ gasFeeWei: string }>({ type: "ESTIMATE_GAS", payload: { amountEth: token === "ETH" ? amount : undefined } });
    if (gasRes.ok && gasRes.data) {
      const eth = parseFloat(gasRes.data.gasFeeWei) / 1e18;
      setGasFee(`~${eth.toFixed(8)} ETH`);
    } else {
      setGasFee("Unable to estimate");
    }
    setConfirming(true);
  }

  async function executeShield() {
    setConfirming(false);
    setLoading(true);
    const type = token === "ETH" ? "SHIELD_ETH" : "SHIELD_USDC";
    const payload = token === "ETH" ? { amountEth: amount } : { amountUsdc: amount };
    const res = await sendMessage<{ txHash: string }>({ type, payload });
    if (res.ok && res.data) { setTxHash(res.data.txHash); onDone(); }
    else setError(res.error ?? "Shield failed");
    setLoading(false);
  }

  async function handleUnshield() {
    setError(""); setTxHash("");
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) { setError("Enter a valid amount"); return; }
    const gasRes = await sendMessage<{ gasFeeWei: string }>({ type: "ESTIMATE_GAS", payload: {} });
    if (gasRes.ok && gasRes.data) {
      const eth = parseFloat(gasRes.data.gasFeeWei) / 1e18;
      setGasFee(`~${eth.toFixed(8)} ETH`);
    } else {
      setGasFee("Unable to estimate");
    }
    setConfirming(true);
  }

  async function executeUnshield() {
    setConfirming(false);
    const parsed = parseFloat(amount);
    setLoading(true);
    const amountUnits = BigInt(Math.round(parsed * 1_000_000)).toString();
    const res = await sendMessage<{ txHash: string }>({ type: "UNSHIELD_ETH", payload: { amountUnits } });
    if (res.ok && res.data) { setTxHash(res.data.txHash); onDone(); }
    else setError(res.error ?? "Unshield failed");
    setLoading(false);
  }

  function switchMode(m: "shield" | "unshield") {
    setMode(m); setAmount(""); setTxHash(""); setError(""); setConfirming(false);
  }

  const confirmModal = confirming ? (
    mode === "shield" ? (
      <ConfirmModal
        title={`Encrypt ${token}`}
        rows={[
          ["Action", `Shield → s${token}`],
          ["Amount", `${amount} ${token}`],
          ["Token", token === "ETH" ? "ETH → sETH" : "USDC → sUSDC"],
          ["Network fee", gasFee ?? "Estimating…"],
        ]}
        confirmLabel={`🔒 Encrypt ${token}`}
        onConfirm={executeShield}
        onCancel={() => setConfirming(false)}
        loading={loading}
      />
    ) : (
      <ConfirmModal
        title="Decrypt sETH"
        rows={[
          ["Action", "Unshield sETH → ETH"],
          ["Amount", `${amount} sETH`],
          ["Network fee", gasFee ?? "Estimating…"],
          ["Steps", "3 on-chain transactions"],
        ]}
        confirmLabel="🔓 Decrypt sETH"
        onConfirm={executeUnshield}
        onCancel={() => setConfirming(false)}
        loading={loading}
      />
    )
  ) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {confirmModal}
      <div>
        <div className="section-label" style={{ marginBottom: 4 }}>Encrypt / Decrypt</div>
        <div style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.5 }}>
          {mode === "shield" ? "Wrap tokens into FHE-encrypted FHERC20. Balances become on-chain ciphertext." : "Unshield sETH back to native ETH via on-chain claim with CoFHE proof."}
        </div>
      </div>

      {/* Encrypt / Decrypt mode toggle */}
      <div className="pill-toggle">
        <button className={`pill-opt ${mode === "shield" ? "on" : ""}`} onClick={() => switchMode("shield")}>
          🔒 Encrypt
        </button>
        <button className={`pill-opt ${mode === "unshield" ? "on" : ""}`} onClick={() => switchMode("unshield")}>
          🔓 Decrypt
        </button>
      </div>

      {mode === "shield" && (
        /* Token toggle */
        <div className="pill-toggle">
          <button className={`pill-opt ${token === "ETH" ? "on" : ""}`} onClick={() => setToken("ETH")}>ETH → sETH</button>
          <button className={`pill-opt ${token === "USDC" ? "on" : ""}`} onClick={() => setToken("USDC")}>USDC → sUSDC</button>
        </div>
      )}

      {/* Amount input */}
      <div style={{ position: "relative" }}>
        <input
          type="number"
          placeholder={mode === "shield" ? `Amount in ${token}` : "Amount in sETH"}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="veil-input"
          style={{ paddingRight: 60 }}
        />
        <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 12, fontWeight: 700, color: "var(--text-3)" }}>
          {mode === "shield" ? token : "sETH"}
        </span>
      </div>

      {/* Percentage quick-select buttons */}
      {mode === "shield" && token === "ETH" && ethBalance > 0 && (
        <div style={{ display: "flex", gap: 6 }}>
          {PCT_OPTS.map(pct => (
            <button
              key={pct}
              onClick={() => applyPct(pct)}
              style={{
                flex: 1, padding: "5px 0", fontSize: 11, fontWeight: 700,
                background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)",
                borderRadius: 8, cursor: "pointer", color: "var(--text-3)",
                transition: "all 0.15s",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(124,58,237,0.5)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--violet-l)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-3)"; }}
            >
              {pct === 100 ? "MAX" : `${pct}%`}
            </button>
          ))}
        </div>
      )}

      {/* Steps indicator */}
      {mode === "shield" && token === "USDC" && (
        <div style={{ padding: "10px 14px", background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.14)", borderRadius: 10, fontSize: 11, color: "var(--text-3)" }}>
          <span style={{ fontWeight: 700, color: "var(--text-2)" }}>Steps: </span>
          <span style={{ marginRight: 6, color: "#a78bfa" }}>① Approve</span>
          <span style={{ color: "var(--text-3)" }}>→</span>
          <span style={{ marginLeft: 6, color: "#67e8f9" }}>② Encrypt</span>
        </div>
      )}

      {mode === "unshield" && (
        <div style={{ padding: "10px 14px", background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.12)", borderRadius: 10, fontSize: 11, color: "var(--text-3)" }}>
          <span style={{ fontWeight: 700, color: "var(--text-2)" }}>Steps: </span>
          <span style={{ marginRight: 6, color: "#a78bfa" }}>① Unshield (burn sETH)</span>
          <span style={{ color: "var(--text-3)" }}>→</span>
          <span style={{ marginLeft: 6, color: "#67e8f9" }}>② CoFHE proof</span>
          <span style={{ color: "var(--text-3)" }}>→</span>
          <span style={{ marginLeft: 6, color: "#4ade80" }}>③ Claim ETH</span>
        </div>
      )}

      {/* Summary card */}
      {amount && (
        <div className="glass-card" style={{ padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "var(--text-3)" }}>You'll {mode === "shield" ? "receive" : "unshield"}</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#a78bfa" }}>
            {amount} {mode === "shield" ? `s${token}` : "ETH"}
          </span>
        </div>
      )}

      {error    && <div className="tx-err">{error}</div>}
      {txHash   && <div className="tx-ok">✓ Tx: {txHash.slice(0, 22)}…</div>}

      <button
        onClick={mode === "shield" ? handleShield : handleUnshield}
        disabled={loading || !amount}
        className="btn-v"
      >
        {loading
          ? <><div className="spinner anim-spin" />{mode === "shield" ? "Shielding…" : "Unshielding…"}</>
          : mode === "shield"
            ? <><IconShield size={16} />Shield {token}</>
            : <><IconShield size={16} />Unshield sETH → ETH</>}
      </button>
    </div>
  );
}

// ─── Send tab ─────────────────────────────────────────────────────────────────

function SendTab({ state, onDone }: { state: WalletState; onDone: () => void }) {
  const [mode, setMode]         = useState<"eth" | "private">("eth");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount]     = useState("");
  const [loading, setLoading]   = useState(false);
  const [txHash, setTxHash]     = useState("");
  const [error, setError]       = useState("");
  const [confirming, setConfirming] = useState(false);
  const [gasFee, setGasFee]     = useState<string | null>(null);

  function reset() { setTxHash(""); setError(""); }

  async function handleSendETH() {
    reset();
    if (!recipient.match(/^0x[0-9a-fA-F]{40}$/)) { setError("Invalid address (must be 0x…)"); return; }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) { setError("Enter a valid amount"); return; }
    // Fetch gas estimate
    const gasRes = await sendMessage<{ gasFeeWei: string }>({ type: "ESTIMATE_GAS", payload: { to: recipient, amountEth: amount } });
    if (gasRes.ok && gasRes.data) {
      const eth = parseFloat(gasRes.data.gasFeeWei) / 1e18;
      setGasFee(`~${eth.toFixed(8)} ETH`);
    } else {
      setGasFee("Unable to estimate");
    }
    setConfirming(true);
  }

  async function executeSendETH() {
    setConfirming(false);
    setLoading(true);
    const res = await sendMessage<{ txHash: string }>({ type: "SEND_ETH", payload: { to: recipient, amountEth: amount } });
    if (res.ok && res.data) { setTxHash(res.data.txHash); onDone(); }
    else setError(res.error ?? "Transaction failed");
    setLoading(false);
  }

  async function handlePrivateSend() {
    reset();
    if (!recipient.match(/^0x[0-9a-fA-F]{40}$/)) { setError("Invalid stealth address"); return; }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) { setError("Enter a valid amount"); return; }
    const gasRes = await sendMessage<{ gasFeeWei: string }>({ type: "ESTIMATE_GAS", payload: {} });
    if (gasRes.ok && gasRes.data) {
      const eth = parseFloat(gasRes.data.gasFeeWei) / 1e18;
      setGasFee(`~${eth.toFixed(8)} ETH`);
    } else {
      setGasFee("Unable to estimate");
    }
    setConfirming(true);
  }

  async function executePrivateSend() {
    setConfirming(false);
    setLoading(true);
    const amountUnits = BigInt(Math.round(parseFloat(amount) * 1_000_000)).toString();
    const res = await sendMessage<{ txHash: string }>({ type: "PRIVATE_SEND", payload: { stealthRecipient: recipient, amountUnits } });
    if (res.ok && res.data) { setTxHash(res.data.txHash); onDone(); }
    else setError(res.error ?? "Send failed");
    setLoading(false);
  }

  function handleModeSwitch(m: "eth" | "private") {
    setMode(m); setRecipient(""); setAmount(""); reset(); setConfirming(false);
  }

  const confirmModal = confirming ? (
    mode === "eth" ? (
      <ConfirmModal
        title="Confirm Send"
        rows={[
          ["To", recipient.slice(0, 10) + "…" + recipient.slice(-8)],
          ["Amount", `${amount} ETH`],
          ["Network fee", gasFee ?? "Estimating…"],
          ["Network", state.chainId === 11155111 ? "Eth Sepolia" : state.chainId === 421614 ? "Arb Sepolia" : "Base Sepolia"],
        ]}
        confirmLabel="Send ETH"
        onConfirm={executeSendETH}
        onCancel={() => setConfirming(false)}
        loading={loading}
        danger
      />
    ) : (
      <ConfirmModal
        title="Confirm Private Send"
        rows={[
          ["To (stealth)", recipient.slice(0, 10) + "…" + recipient.slice(-8)],
          ["Amount", `${amount} sETH`],
          ["Network fee", gasFee ?? "Estimating…"],
          ["Privacy", "Amount + recipient hidden"],
        ]}
        confirmLabel="Send Privately"
        onConfirm={executePrivateSend}
        onCancel={() => setConfirming(false)}
        loading={loading}
        danger
      />
    )
  ) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {confirmModal}
      <div>
        <div className="section-label" style={{ marginBottom: 4 }}>Send</div>
      </div>

      {/* Mode toggle */}
      <div className="pill-toggle">
        <button className={`pill-opt ${mode === "eth" ? "on" : ""}`} onClick={() => handleModeSwitch("eth")}>
          Transfer ETH
        </button>
        <button className={`pill-opt ${mode === "private" ? "on" : ""}`} onClick={() => handleModeSwitch("private")}>
          Private Send
        </button>
      </div>

      {mode === "eth" ? (
        <>
          <div style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.5 }}>
            Send ETH to any address on the current network.
          </div>

          <input
            placeholder="Recipient address (0x…)"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="veil-input mono"
          />

          <div style={{ position: "relative" }}>
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendETH()}
              className="veil-input"
              style={{ paddingRight: 52 }}
            />
            <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 12, fontWeight: 700, color: "var(--text-3)" }}>ETH</span>
          </div>

          {error  && <div className="tx-err">{error}</div>}
          {txHash && <div className="tx-ok">✓ Tx: {txHash.slice(0, 20)}…</div>}

          <button onClick={handleSendETH} disabled={loading || !recipient || !amount} className="btn-v">
            {loading
              ? <><div className="spinner anim-spin" />Sending…</>
              : <><IconSend size={16} />Send ETH</>}
          </button>
        </>
      ) : (
        <>
          <div style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.5 }}>
            Send sETH via VeilPool. Amount and recipient are hidden from blockchain observers.
          </div>

          <input
            placeholder="Stealth recipient (0x…)"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="veil-input mono"
          />

          <div style={{ position: "relative" }}>
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handlePrivateSend()}
              className="veil-input"
              style={{ paddingRight: 58 }}
            />
            <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 12, fontWeight: 700, color: "var(--text-3)" }}>sETH</span>
          </div>

          {error  && <div className="tx-err">{error}</div>}
          {txHash && <div className="tx-ok">✓ Tx: {txHash.slice(0, 20)}…</div>}

          <button onClick={handlePrivateSend} disabled={loading || !recipient || !amount} className="btn-v">
            {loading
              ? <><div className="spinner anim-spin" />Sending…</>
              : <><IconSend size={16} />Private Send</>}
          </button>

          <div style={{ padding: "10px 14px", background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.12)", borderRadius: 12, fontSize: 11, color: "var(--text-3)", lineHeight: 1.5 }}>
            💡 Get the stealth meta-address from the recipient's <strong style={{ color: "var(--text-2)" }}>Receive</strong> tab.
          </div>
        </>
      )}
    </div>
  );
}

// ─── Receive tab ──────────────────────────────────────────────────────────────

function ReceiveTab({ state }: { state: WalletState }) {
  const [copied, setCopied] = useState<"addr" | "meta" | null>(null);

  const address = state.account?.address ?? "";
  const metaAddr = state.account
    ? "0x" + (state.account.spendPubKey ?? "") + (state.account.viewPubKey ?? "")
    : "";

  async function copy(text: string, which: "addr" | "meta") {
    await navigator.clipboard.writeText(text);
    setCopied(which);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Wallet address */}
      <div>
        <div className="section-label" style={{ marginBottom: 8 }}>Wallet address</div>
        <div className="glass-card" style={{ padding: "12px 14px" }}>
          <div style={{ fontSize: 12, fontFamily: '"SF Mono","Fira Code",monospace', color: "var(--text-2)", wordBreak: "break-all", lineHeight: 1.6, marginBottom: 10 }}>
            {address || "—"}
          </div>
          <button className="btn-g" style={{ width: "100%", fontSize: 12 }} onClick={() => copy(address, "addr")}>
            {copied === "addr" ? <><IconCheck />Copied!</> : <><IconCopy />Copy Address</>}
          </button>
        </div>
      </div>

      {/* Stealth meta-address */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <span className="section-label">Stealth meta-address</span>
          <span className="fhe-badge">ERC-5564</span>
        </div>
        <div className="glass-card" style={{ padding: "12px 14px", borderColor: "rgba(124,58,237,0.2)" }}>
          <div style={{ fontSize: 10, fontFamily: '"SF Mono","Fira Code",monospace', color: "var(--text-3)", wordBreak: "break-all", lineHeight: 1.7, marginBottom: 10 }}>
            {metaAddr || "—"}
          </div>
          <button className="btn-g" style={{ width: "100%", fontSize: 12 }} onClick={() => copy(metaAddr, "meta")}>
            {copied === "meta" ? <><IconCheck />Copied!</> : <><IconCopy />Copy Meta-Address</>}
          </button>
        </div>
      </div>

      <div style={{ padding: "10px 14px", background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.14)", borderRadius: 12, fontSize: 11, color: "var(--text-3)", lineHeight: 1.5 }}>
        📮 Share your <strong style={{ color: "var(--text-2)" }}>stealth meta-address</strong> so others can send to you privately. Each send creates a unique one-time address.
      </div>
    </div>
  );
}

// ─── Settings tab ─────────────────────────────────────────────────────────────

function SettingsTab({ state }: { state: WalletState }) {
  const [secAction, setSecAction] = useState<"seed" | "pk" | null>(null);
  const [secPassword, setSecPassword] = useState("");
  const [secError, setSecError] = useState("");
  const [secLoading, setSecLoading] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleReveal() {
    setSecError(""); setSecLoading(true);
    if (secAction === "seed") {
      const res = await sendMessage<{ mnemonic: string }>({ type: "EXPORT_MNEMONIC", payload: { password: secPassword } });
      if (res.ok && res.data) { setRevealed(res.data.mnemonic); }
      else { setSecError(res.error ?? "Wrong password"); }
    } else {
      // Export private key — re-auth via UNLOCK which also returns the state
      const res = await sendMessage<WalletState>({ type: "UNLOCK", payload: { password: secPassword } });
      if (res.ok) {
        // Get vault to get the private key — we re-use EXPORT_MNEMONIC logic via dedicated handler
        // Actually we read from storage via service worker: add simple GET_PRIVKEY via password
        const res2 = await sendMessage<{ mnemonic: string }>({ type: "EXPORT_MNEMONIC", payload: { password: secPassword } });
        setSecError("Private key export not supported for this wallet type — use seed phrase backup.");
      } else {
        setSecError(res.error ?? "Wrong password");
      }
    }
    setSecLoading(false);
  }

  function closeModal() {
    setSecAction(null); setSecPassword(""); setSecError(""); setRevealed(null); setCopied(false);
  }

  async function copyToClipboard(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const rows = [
    ["Version",       "VEIL v0.2.0"],
    ["FHE Engine",    "Fhenix CoFHE 0.5.2"],
    ["Stealth",       "ERC-5564 secp256k1"],
    ["Encryption",    "AES-256-GCM + PBKDF2"],
    ["Network",       CHAINS[state.chainId as SupportedChainId]?.name ?? "—"],
    ["Auto-lock",     "15 minutes"],
  ];

  const secModal = secAction && createPortal(
    <div className="confirm-overlay" onClick={closeModal}>
      <div className="confirm-sheet" onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: secAction === "seed" ? "#fbbf24" : "var(--text-1)" }}>
            {secAction === "seed" ? "⚠ Backup Seed Phrase" : "Export Private Key"}
          </div>
          <button onClick={closeModal} style={{ background: "none", border: "none", color: "var(--text-3)", cursor: "pointer", fontSize: 18, padding: 0 }}>✕</button>
        </div>

        {!revealed ? (
          <>
            <div style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 14, lineHeight: 1.6 }}>
              {secAction === "seed"
                ? "Your seed phrase is the only way to restore your wallet if you lose access. Never share it with anyone."
                : "Your private key gives full access to your wallet. Keep it secret."}
            </div>
            <input
              type="password"
              placeholder="Enter your password to confirm"
              value={secPassword}
              onChange={e => setSecPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleReveal()}
              className="veil-input"
              autoFocus
            />
            {secError && <div className="tx-err" style={{ marginTop: 8 }}>{secError}</div>}
            <button onClick={handleReveal} disabled={secLoading || !secPassword} className="btn-v" style={{ marginTop: 12 }}>
              {secLoading ? <><div className="spinner anim-spin" />Verifying…</> : "Reveal"}
            </button>
          </>
        ) : (
          <>
            <div style={{ background: "rgba(234,179,8,0.07)", border: "1px solid rgba(234,179,8,0.25)", borderRadius: 10, padding: "12px", marginBottom: 14 }}>
              {secAction === "seed" ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                  {revealed.split(" ").map((w, i) => (
                    <div key={i} style={{ background: "rgba(124,58,237,0.1)", borderRadius: 7, padding: "6px 8px", display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ fontSize: 10, color: "var(--text-3)", minWidth: 14, textAlign: "right" }}>{i+1}.</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-1)", fontFamily: "monospace" }}>{w}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12, fontFamily: "monospace", color: "var(--text-1)", wordBreak: "break-all", lineHeight: 1.6 }}>{revealed}</div>
              )}
            </div>
            <button onClick={() => copyToClipboard(revealed)} style={{
              width: "100%", padding: "10px", borderRadius: 10, border: "1px solid rgba(124,58,237,0.3)", background: copied ? "rgba(16,185,129,0.1)" : "rgba(124,58,237,0.08)",
              color: copied ? "#6ee7b7" : "var(--text-2)", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s",
            }}>
              {copied ? "✓ Copied!" : "Copy to Clipboard"}
            </button>
            <div style={{ marginTop: 10, fontSize: 11, color: "#fbbf24", textAlign: "center" }}>
              ⚠ Close this window when done. Never screenshot your seed phrase.
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {secModal}

      {/* Security section */}
      <div className="section-label" style={{ marginBottom: 10 }}>Security</div>
      <div className="glass-card" style={{ padding: "8px 12px", display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
        <button onClick={() => { setSecAction("seed"); setRevealed(null); setSecPassword(""); setSecError(""); }} style={{
          display: "flex", alignItems: "center", gap: 10, padding: "10px 8px", background: "none", border: "none",
          cursor: "pointer", borderRadius: 8, transition: "background 0.15s", width: "100%", textAlign: "left",
        }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)" }}>Backup Seed Phrase</div>
            <div style={{ fontSize: 11, color: "var(--text-3)" }}>Write down your 12-word recovery phrase</div>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: "auto" }}><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>

      <div className="section-label" style={{ marginBottom: 12 }}>About</div>
      <div className="glass-card" style={{ padding: "0 16px" }}>
        {rows.map(([label, value]) => (
          <div key={label} className="info-row">
            <span style={{ fontSize: 13, color: "var(--text-3)" }}>{label}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)" }}>{value}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, padding: "12px 14px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.18)", borderRadius: 12, fontSize: 11, color: "#6ee7b7", lineHeight: 1.6 }}>
        🔒 Your private keys are encrypted with AES-256-GCM and derived with 310,000 PBKDF2 iterations. They never leave this device in plaintext.
      </div>

      <div style={{ marginTop: 10, padding: "12px 14px", background: "rgba(6,182,212,0.05)", border: "1px solid rgba(6,182,212,0.14)", borderRadius: 12, fontSize: 11, color: "var(--text-3)", lineHeight: 1.8 }}>
        <div style={{ fontWeight: 700, color: "var(--text-2)", marginBottom: 4 }}>Veil Advantages</div>
        <div>🦾 Stealth addresses (ERC-5564) — private receives</div>
        <div>🌐 Multi-chain: Ethereum · Arbitrum · Base Sepolia</div>
        <div>💬 VeilPool private sends (hidden amount + recipient)</div>
        <div>🔓 Full encrypt/decrypt (shield + unshield) flow</div>
        <div>📦 Chrome extension — works anywhere, no website needed</div>
      </div>
    </div>
  );
}
