import { useState } from "react";
import { sendMessage } from "../hooks/useMessage";
import type { WalletState } from "../../shared/types";

type Screen =
  | "choose"       // pick create or import
  | "create-pw"    // set password for new wallet
  | "backup"       // show seed phrase, must click confirm
  | "import-type"  // pick seed phrase or private key
  | "import-seed"  // enter seed phrase + password
  | "import-pk";   // enter private key + password

interface Props {
  onCreated: (state: WalletState) => void;
}

function PasswordStrength({ pw }: { pw: string }) {
  const strength = pw.length >= 16 ? 4 : pw.length >= 12 ? 3 : pw.length >= 8 ? 2 : pw.length > 0 ? 1 : 0;
  const colors = ["", "#ef4444", "#f97316", "#eab308", "#22c55e"];
  if (!pw.length) return null;
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[...Array(4)].map((_, i) => (
        <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < strength ? colors[strength] : "rgba(255,255,255,0.08)", transition: "background 0.3s" }} />
      ))}
    </div>
  );
}

const ShieldIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="M9 12l2 2 4-4"/>
  </svg>
);

export function CreateWallet({ onCreated }: Props) {
  const [screen, setScreen] = useState<Screen>("choose");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [seedPhrase, setSeedPhrase] = useState("");
  const [importSeed, setImportSeed] = useState("");
  const [importPk, setImportPk] = useState("");
  const [backupChecked, setBackupChecked] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (password !== confirm) { setError("Passwords don't match"); return; }
    setLoading(true);
    const res = await sendMessage<{ address: string; mnemonic: string }>({ type: "CREATE_WALLET", payload: { password } });
    if (res.ok && res.data) {
      setSeedPhrase(res.data.mnemonic);
      setScreen("backup");
    } else {
      setError(res.error ?? "Failed to create wallet");
    }
    setLoading(false);
  }

  async function handleFinishBackup() {
    const stateRes = await sendMessage<WalletState>({ type: "GET_STATE", payload: undefined });
    if (stateRes.ok && stateRes.data) onCreated(stateRes.data);
  }

  async function handleImportSeed() {
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (password !== confirm) { setError("Passwords don't match"); return; }
    const words = importSeed.trim().split(/\s+/);
    if (words.length !== 12 && words.length !== 24) { setError("Seed phrase must be 12 or 24 words"); return; }
    setLoading(true);
    const res = await sendMessage<{ address: string }>({ type: "IMPORT_MNEMONIC", payload: { mnemonic: importSeed.trim(), password } });
    if (res.ok) {
      const stateRes = await sendMessage<WalletState>({ type: "GET_STATE", payload: undefined });
      if (stateRes.ok && stateRes.data) onCreated(stateRes.data);
    } else {
      setError(res.error ?? "Failed to import wallet");
    }
    setLoading(false);
  }

  async function handleImportPk() {
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (password !== confirm) { setError("Passwords don't match"); return; }
    if (!/^(0x)?[0-9a-fA-F]{64}$/.test(importPk.trim())) { setError("Invalid private key (must be 64 hex chars)"); return; }
    setLoading(true);
    const res = await sendMessage<{ address: string }>({ type: "IMPORT_WALLET", payload: { privateKey: importPk.trim(), password } });
    if (res.ok) {
      const stateRes = await sendMessage<WalletState>({ type: "GET_STATE", payload: undefined });
      if (stateRes.ok && stateRes.data) onCreated(stateRes.data);
    } else {
      setError(res.error ?? "Failed to import wallet");
    }
    setLoading(false);
  }

  function goBack() {
    setError(""); setPassword(""); setConfirm(""); setImportSeed(""); setImportPk(""); setBackupChecked(false);
    if (screen === "create-pw") setScreen("choose");
    else if (screen === "import-seed" || screen === "import-pk") setScreen("import-type");
    else setScreen("choose");
  }

  const logo = (
    <div style={{ marginBottom: 24, textAlign: "center" }}>
      <div style={{ width: 64, height: 64, borderRadius: 22, background: "linear-gradient(135deg, rgba(124,58,237,0.18), rgba(6,182,212,0.08))", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", boxShadow: "0 0 40px rgba(124,58,237,0.15)" }}>
        <ShieldIcon />
      </div>
      <div className="logo-text" style={{ fontSize: 32, marginBottom: 4 }}>VEIL</div>
      <div style={{ fontSize: 11, color: "var(--text-3)", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600 }}>FHE Privacy Wallet</div>
    </div>
  );

  const footer = (
    <div style={{ padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, borderTop: "1px solid var(--border)" }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
      </svg>
      <span style={{ fontSize: 10, color: "var(--text-3)", letterSpacing: "0.02em" }}>AES-256-GCM encrypted · Keys never leave this device</span>
    </div>
  );

  const backBtn = (
    <button onClick={goBack} style={{ background: "none", border: "none", color: "var(--text-3)", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4, padding: "0 0 16px", alignSelf: "flex-start" }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
      Back
    </button>
  );

  // ── CHOOSE ───────────────────────────────────────────────────────────────────
  if (screen === "choose") return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%", background: "#08080f", overflow: "hidden" }}>
      <div className="orb orb-v anim-float-orb"  style={{ top: -70, left: -50 }} />
      <div className="orb orb-c anim-float-orb2" style={{ bottom: 60, right: -50 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "28px 24px", position: "relative", zIndex: 10 }} className="anim-fade-scale">
        {logo}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn-v" onClick={() => setScreen("create-pw")} style={{ padding: "14px", fontSize: 14 }}>
            + Create New Wallet
          </button>
          <button onClick={() => setScreen("import-type")} style={{
            padding: "14px", fontSize: 14, borderRadius: 12, border: "1px solid rgba(124,58,237,0.35)", background: "rgba(124,58,237,0.07)",
            color: "var(--text-1)", cursor: "pointer", fontWeight: 600, letterSpacing: "0.01em",
            transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Import Existing Wallet
          </button>
        </div>
      </div>
      {footer}
    </div>
  );

  // ── CREATE PASSWORD ───────────────────────────────────────────────────────────
  if (screen === "create-pw") return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%", background: "#08080f", overflow: "hidden" }}>
      <div className="orb orb-v anim-float-orb"  style={{ top: -70, left: -50 }} />
      <div className="orb orb-c anim-float-orb2" style={{ bottom: 60, right: -50 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "24px", position: "relative", zIndex: 10, overflowY: "auto" }} className="anim-fade-scale">
        {backBtn}
        {logo}
        <div className="glass-card" style={{ width: "100%", padding: "20px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)", marginBottom: 2 }}>Set wallet password</div>
          <input type="password" placeholder="Password — 8+ characters" value={password} onChange={e => setPassword(e.target.value)} className="veil-input" autoFocus />
          <input type="password" placeholder="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} onKeyDown={e => e.key === "Enter" && handleCreate()} className="veil-input" />
          <PasswordStrength pw={password} />
          {error && <div className="tx-err">{error}</div>}
          <button onClick={handleCreate} disabled={loading} className="btn-v" style={{ marginTop: 4 }}>
            {loading ? <><div className="spinner anim-spin" />Generating wallet…</> : "Create Wallet"}
          </button>
        </div>
        <div style={{ marginTop: 12, fontSize: 11, color: "var(--text-3)", textAlign: "center", lineHeight: 1.6 }}>
          A 12-word seed phrase will be generated.<br/>Store it safely — it's your only backup.
        </div>
      </div>
      {footer}
    </div>
  );

  // ── SEED PHRASE BACKUP ────────────────────────────────────────────────────────
  if (screen === "backup") {
    const words = seedPhrase.split(" ");
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%", background: "#08080f", overflow: "hidden" }}>
        <div className="orb orb-v anim-float-orb" style={{ top: -50, right: -30 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "20px 20px 0", position: "relative", zIndex: 10, overflowY: "auto" }} className="anim-fade-scale">
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-1)", marginBottom: 4 }}>Back Up Your Seed Phrase</div>
            <div style={{ fontSize: 12, color: "var(--text-3)", lineHeight: 1.5 }}>
              Write these 12 words in order and store them safely.<br/>
              <span style={{ color: "#ef4444" }}>Never share them with anyone.</span>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 14 }}>
            {words.map((w, i) => (
              <div key={i} style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.18)", borderRadius: 8, padding: "7px 8px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 10, color: "var(--text-3)", minWidth: 16, textAlign: "right" }}>{i + 1}.</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-1)", fontFamily: "monospace" }}>{w}</span>
              </div>
            ))}
          </div>
          <div style={{ background: "rgba(234,179,8,0.07)", border: "1px solid rgba(234,179,8,0.2)", borderRadius: 10, padding: "10px 12px", marginBottom: 12, fontSize: 11, color: "#fbbf24", lineHeight: 1.5 }}>
            If you lose this phrase and forget your password, your funds cannot be recovered.
          </div>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", marginBottom: 12 }}>
            <input type="checkbox" checked={backupChecked} onChange={e => setBackupChecked(e.target.checked)} style={{ width: 16, height: 16, marginTop: 1, accentColor: "#7c3aed", cursor: "pointer" }} />
            <span style={{ fontSize: 12, color: "var(--text-2)", lineHeight: 1.5 }}>I have written down my seed phrase and stored it safely</span>
          </label>
          <button onClick={handleFinishBackup} disabled={!backupChecked} className="btn-v" style={{ marginBottom: 16, opacity: backupChecked ? 1 : 0.5 }}>
            I've Saved My Seed Phrase →
          </button>
        </div>
        {footer}
      </div>
    );
  }

  // ── IMPORT TYPE ───────────────────────────────────────────────────────────────
  if (screen === "import-type") return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%", background: "#08080f", overflow: "hidden" }}>
      <div className="orb orb-v anim-float-orb" style={{ top: -70, left: -50 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "24px", position: "relative", zIndex: 10 }} className="anim-fade-scale">
        {backBtn}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-1)", marginBottom: 6 }}>Import Wallet</div>
          <div style={{ fontSize: 13, color: "var(--text-3)" }}>Choose how to restore your wallet</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn-v" onClick={() => setScreen("import-seed")} style={{ padding: "16px", textAlign: "left", display: "flex", alignItems: "center", gap: 12 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>Seed Phrase</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 400 }}>12 or 24 word recovery phrase</div>
            </div>
          </button>
          <button onClick={() => setScreen("import-pk")} style={{
            padding: "16px", borderRadius: 12, border: "1px solid rgba(124,58,237,0.3)", background: "rgba(124,58,237,0.06)",
            color: "var(--text-1)", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
            </svg>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text-1)", marginBottom: 2 }}>Private Key</div>
              <div style={{ fontSize: 11, color: "var(--text-3)", fontWeight: 400 }}>64 hex character private key</div>
            </div>
          </button>
        </div>
      </div>
      {footer}
    </div>
  );

  // ── IMPORT SEED PHRASE ────────────────────────────────────────────────────────
  if (screen === "import-seed") return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%", background: "#08080f", overflow: "hidden" }}>
      <div className="orb orb-v anim-float-orb" style={{ top: -70, left: -50 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "20px 20px 0", position: "relative", zIndex: 10, overflowY: "auto" }} className="anim-fade-scale">
        {backBtn}
        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-1)", marginBottom: 4 }}>Enter Seed Phrase</div>
        <div style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 14 }}>Type your 12 or 24 word recovery phrase, separated by spaces.</div>
        <div className="glass-card" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <textarea
            value={importSeed}
            onChange={e => setImportSeed(e.target.value)}
            placeholder="word1 word2 word3 ... word12"
            className="veil-input"
            style={{ height: 88, resize: "none", fontFamily: "monospace", fontSize: 13, lineHeight: 1.6 }}
          />
          <div style={{ fontSize: 11, color: "var(--text-3)" }}>
            Words entered: <strong style={{ color: importSeed.trim() ? "var(--text-1)" : "var(--text-3)" }}>{importSeed.trim() ? importSeed.trim().split(/\s+/).length : 0}</strong> / 12 or 24
          </div>
          <input type="password" placeholder="New password — 8+ characters" value={password} onChange={e => setPassword(e.target.value)} className="veil-input" />
          <input type="password" placeholder="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} onKeyDown={e => e.key === "Enter" && handleImportSeed()} className="veil-input" />
          <PasswordStrength pw={password} />
          {error && <div className="tx-err">{error}</div>}
          <button onClick={handleImportSeed} disabled={loading} className="btn-v">
            {loading ? <><div className="spinner anim-spin" />Importing…</> : "Import Wallet"}
          </button>
        </div>
      </div>
      {footer}
    </div>
  );

  // ── IMPORT PRIVATE KEY ────────────────────────────────────────────────────────
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%", background: "#08080f", overflow: "hidden" }}>
      <div className="orb orb-v anim-float-orb" style={{ top: -70, left: -50 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "20px 20px 0", position: "relative", zIndex: 10, overflowY: "auto" }} className="anim-fade-scale">
        {backBtn}
        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-1)", marginBottom: 4 }}>Import Private Key</div>
        <div style={{ fontSize: 12, color: "var(--text-3)", marginBottom: 14 }}>Paste your 64-character hex private key (with or without 0x prefix).</div>
        <div className="glass-card" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <input type="password" placeholder="0x... or 64 hex characters" value={importPk} onChange={e => setImportPk(e.target.value)} className="veil-input" style={{ fontFamily: "monospace" }} autoFocus />
          <input type="password" placeholder="New password — 8+ characters" value={password} onChange={e => setPassword(e.target.value)} className="veil-input" />
          <input type="password" placeholder="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} onKeyDown={e => e.key === "Enter" && handleImportPk()} className="veil-input" />
          <PasswordStrength pw={password} />
          {error && <div className="tx-err">{error}</div>}
          <button onClick={handleImportPk} disabled={loading} className="btn-v">
            {loading ? <><div className="spinner anim-spin" />Importing…</> : "Import Wallet"}
          </button>
        </div>
      </div>
      {footer}
    </div>
  );
}


