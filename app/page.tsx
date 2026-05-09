"use client";
import { useState } from "react";

type Tab = "Job Offer" | "T&C / Policy" | "Message";
type Lang = "English" | "Hindi";
type ResultItem = { clause: string; explanation: string; flag: "safe" | "warning" | "danger" };
type Result = {
  verdict: string;
  reason: string;
  tips: string[];
  points?: ResultItem[];
} | null;

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Job Offer");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [lang, setLang] = useState<Lang>("English");

  const tabs: Tab[] = ["Job Offer", "T&C / Policy", "Message"];

  const placeholders: Record<Tab, string> = {
    "Job Offer": "Paste the job offer text here...\n\nExample: 'Hiring! Work from home, earn ₹50,000/month, no experience needed, pay ₹500 registration fee, WhatsApp now...'",
    "T&C / Policy": "Paste Terms & Conditions or Privacy Policy text here...\n\nWe'll break it down clause by clause in simple language.",
    "Message": "Paste any suspicious message here...\n\nExample: WhatsApp forwards, emails, SMS, investment offers, lottery messages...",
  };

  async function handleScan() {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, type: activeTab, lang }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ verdict: "ERROR", reason: "Something went wrong. Try again.", tips: [] });
    }
    setLoading(false);
  }

  const verdictStyles: Record<string, { color: string; bg: string; emoji: string }> = {
    SCAM:       { color: "#7a1a1a", bg: "#fdecea", emoji: "🚨" },
    SUSPICIOUS: { color: "#7a5500", bg: "#fdf3dc", emoji: "⚠️" },
    LEGIT:      { color: "#2d5016", bg: "#eaf3de", emoji: "✅" },
    ERROR:      { color: "#4a4a3a", bg: "#f5f0e8", emoji: "❌" },
  };

  const flagColors = { safe: "#2d5016", warning: "#7a5500", danger: "#7a1a1a" };
  const flagBg     = { safe: "#eaf3de", warning: "#fdf3dc", danger: "#fdecea" };
  const flagEmoji  = { safe: "✅", warning: "⚠️", danger: "🚨" };

  const vs = result ? (verdictStyles[result.verdict] || verdictStyles.ERROR) : verdictStyles.ERROR;

  const sharedStyle = {
    minHeight: "100vh",
    background: "linear-gradient(160deg, #f5f0e0 0%, #e8e0c8 60%, #d4cba8 100%)",
    display: "flex" as const,
    flexDirection: "column" as const,
    alignItems: "center" as const,
    padding: "2rem 1rem",
    fontFamily: "'Georgia', serif",
  };

  // ─── LANDING PAGE ────────────────────────────────────────────────
  if (!showScanner) {
    return (
      <main style={{ ...sharedStyle, justifyContent: "center" }}>

        <div style={{ textAlign: "center", maxWidth: "700px", width: "100%" }}>

          {/* Badge */}
          <div style={{
            display: "inline-block",
            background: "#4a5e2a22",
            border: "1px solid #4a5e2a55",
            borderRadius: "20px",
            padding: "4px 16px",
            fontSize: "0.78rem",
            color: "#4a5e2a",
            fontStyle: "italic",
            marginBottom: "1rem",
            letterSpacing: "0.5px",
          }}>
            🤖 Powered by Groq AI + Llama 3.3
          </div>

          {/* Title */}
          <h1 style={{
            fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
            fontSize: "clamp(3rem, 8vw, 5.5rem)",
            color: "#4a5e2a",
            margin: "0 0 0.25rem",
            textShadow: "2px 3px 8px rgba(74,94,42,0.15)",
          }}>🛡️ TrustScan AI</h1>

          <p style={{ fontStyle: "italic", color: "#6b6b4a", fontSize: "1.1rem", marginBottom: "1.5rem" }}>
            Paste it. Scan it. Trust it.
          </p>

          {/* One-line pitch */}
          <p style={{
            color: "#3a3a2a",
            fontSize: "1.05rem",
            lineHeight: "1.9",
            maxWidth: "560px",
            margin: "0 auto 2rem",
            background: "rgba(255,250,235,0.7)",
            borderRadius: "14px",
            padding: "1rem 1.5rem",
            border: "1px solid #c8ba9066",
          }}>
            Got a job offer that feels too good to be true?<br />
            A WhatsApp message asking you to click a link?<br />
            Terms & Conditions you can't understand?<br /><br />
            <strong style={{ color: "#4a5e2a" }}>Just paste it here — TrustScan AI will tell you in seconds if it's a SCAM, SUSPICIOUS, or completely LEGIT.</strong>
          </p>

          {/* How it works */}
          <div style={{ marginBottom: "2rem" }}>
            <p style={{ color: "#6b6b4a", fontSize: "0.85rem", fontStyle: "italic", marginBottom: "0.75rem" }}>How it works</p>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
              {[
                { step: "1", text: "Paste any text", icon: "📋" },
                { step: "2", text: "AI analyzes it", icon: "🤖" },
                { step: "3", text: "Get instant verdict", icon: "🛡️" },
              ].map((s) => (
                <div key={s.step} style={{
                  background: "rgba(255,250,235,0.9)",
                  border: "1.5px solid #c8ba90",
                  borderRadius: "14px",
                  padding: "1rem 1.25rem",
                  minWidth: "140px",
                  textAlign: "center",
                  boxShadow: "0 2px 10px rgba(74,94,42,0.07)",
                }}>
                  <div style={{ fontSize: "1.6rem" }}>{s.icon}</div>
                  <div style={{
                    background: "#4a5e2a",
                    color: "#f5f0e0",
                    borderRadius: "50%",
                    width: "20px",
                    height: "20px",
                    fontSize: "0.72rem",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "6px auto 4px",
                  }}>{s.step}</div>
                  <div style={{ color: "#4a4a2a", fontSize: "0.85rem" }}>{s.text}</div>
                </div>
              ))}
            </div>
          </div>

          {/* What can it scan */}
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "2rem" }}>
            {[
              { icon: "💼", title: "Fake Job Offers", desc: "Detects registration fees, fake salaries, scam hiring patterns" },
              { icon: "📄", title: "T&C / Policies", desc: "Breaks down complex clauses — finds hidden traps & auto-renewals" },
              { icon: "💬", title: "Suspicious Messages", desc: "Phishing links, lottery scams, investment frauds — caught instantly" },
            ].map((card) => (
              <div key={card.title} style={{
                background: "rgba(255,250,235,0.88)",
                border: "1.5px solid #c8ba90",
                borderRadius: "16px",
                padding: "1.1rem 1.25rem",
                maxWidth: "190px",
                textAlign: "center",
                boxShadow: "0 3px 12px rgba(74,94,42,0.07)",
              }}>
                <div style={{ fontSize: "1.8rem" }}>{card.icon}</div>
                <div style={{ fontWeight: "bold", color: "#4a5e2a", marginTop: "6px", fontSize: "0.9rem" }}>{card.title}</div>
                <div style={{ color: "#6b6b4a", fontSize: "0.78rem", marginTop: "5px", fontStyle: "italic", lineHeight: "1.4" }}>{card.desc}</div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={() => setShowScanner(true)}
            style={{
              background: "#4a5e2a",
              color: "#f5f0e0",
              border: "none",
              borderRadius: "50px",
              padding: "1rem 3.5rem",
              fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
              fontSize: "1.7rem",
              cursor: "pointer",
              boxShadow: "0 6px 24px rgba(74,94,42,0.28)",
            }}
          >
            Start Scanning →
          </button>

          <p style={{ marginTop: "0.75rem", color: "#8a8a6a", fontSize: "0.75rem", fontStyle: "italic" }}>
            Free · No signup needed · Results in seconds
          </p>
        </div>

        <p style={{ marginTop: "3rem", color: "#8a8a6a", fontSize: "0.73rem", fontStyle: "italic" }}>
          Built with Zynd AI · Bot-a-thon Hackathon 2025
        </p>
      </main>
    );
  }

  // ─── SCANNER PAGE ────────────────────────────────────────────────
  return (
    <main style={sharedStyle}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <button onClick={() => { setShowScanner(false); setResult(null); setInput(""); }}
          style={{ background: "none", border: "none", color: "#6b6b4a", cursor: "pointer", fontSize: "0.85rem", fontStyle: "italic", marginBottom: "0.4rem" }}>
          ← Back to Home
        </button>
        <h1 style={{
          fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
          fontSize: "clamp(2rem, 5vw, 3rem)",
          color: "#4a5e2a", margin: 0,
        }}>🛡️ TrustScan AI</h1>
        <p style={{ fontStyle: "italic", color: "#6b6b4a", fontSize: "0.88rem", margin: "4px 0 0" }}>
          Paste it. Scan it. Trust it.
        </p>
      </div>

      <div style={{
        background: "rgba(255,250,235,0.92)",
        borderRadius: "20px",
        border: "1.5px solid #c8ba90",
        padding: "2rem",
        width: "100%",
        maxWidth: "660px",
        boxShadow: "0 8px 32px rgba(74,94,42,0.10)",
      }}>

        {/* Tabs + Language toggle */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {tabs.map((tab) => (
              <button key={tab}
                onClick={() => { setActiveTab(tab); setResult(null); setInput(""); }}
                style={{
                  background: activeTab === tab ? "#4a5e2a" : "transparent",
                  color: activeTab === tab ? "#f5f0e0" : "#4a5e2a",
                  border: "1.5px solid #4a5e2a",
                  padding: "5px 14px",
                  borderRadius: "20px",
                  fontSize: "0.8rem",
                  fontFamily: "'Georgia', serif",
                  fontStyle: "italic",
                  cursor: "pointer",
                }}>
                {tab === "Job Offer" ? "💼 " : tab === "T&C / Policy" ? "📄 " : "💬 "}{tab}
              </button>
            ))}
          </div>

          {/* Language Toggle */}
          <div style={{ display: "flex", gap: "6px" }}>
            {(["English", "Hindi"] as Lang[]).map((l) => (
              <button key={l}
                onClick={() => setLang(l)}
                style={{
                  background: lang === l ? "#4a5e2a" : "transparent",
                  color: lang === l ? "#f5f0e0" : "#4a5e2a",
                  border: "1.5px solid #4a5e2a",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  fontFamily: "'Georgia', serif",
                }}>
                {l === "English" ? "🇬🇧 EN" : "🇮🇳 HI"}
              </button>
            ))}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholders[activeTab]}
          rows={8}
          style={{
            width: "100%",
            padding: "1rem",
            borderRadius: "12px",
            border: "1.5px solid #c8ba90",
            background: "#fdfbf3",
            color: "#3a3a2a",
            fontFamily: "'Georgia', serif",
            fontSize: "0.93rem",
            lineHeight: "1.6",
            resize: "vertical",
            outline: "none",
            boxSizing: "border-box",
          }}
        />

        {/* Scan Button */}
        <button
          onClick={handleScan}
          disabled={loading || !input.trim()}
          style={{
            marginTop: "1rem",
            width: "100%",
            padding: "0.9rem",
            background: loading || !input.trim() ? "#b0b890" : "#4a5e2a",
            color: "#f5f0e0",
            border: "none",
            borderRadius: "12px",
            fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
            fontSize: "1.5rem",
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
          }}>
          {loading ? "✨ Analyzing..." : "Scan Now →"}
        </button>

        {/* Result */}
        {result && (
          <div style={{
            marginTop: "1.5rem",
            background: vs.bg,
            border: `1.5px solid ${vs.color}33`,
            borderRadius: "14px",
            padding: "1.25rem",
          }}>
            {/* Verdict badge */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "0.75rem" }}>
              <span style={{
                background: vs.color,
                color: "#fff",
                padding: "5px 18px",
                borderRadius: "20px",
                fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
                fontSize: "1.3rem",
              }}>
                {vs.emoji} {result.verdict}
              </span>
            </div>

            <p style={{ color: "#3a3a2a", fontStyle: "italic", fontSize: "0.95rem", margin: "0 0 1rem", lineHeight: "1.7" }}>
              {result.reason}
            </p>

            {/* Point-by-point for T&C */}
            {result.points && result.points.length > 0 && (
              <div style={{ marginBottom: "1rem" }}>
                <p style={{ color: "#4a5e2a", fontWeight: "bold", fontSize: "0.88rem", margin: "0 0 8px" }}>
                  📋 Clause-by-Clause Breakdown:
                </p>
                {result.points.map((pt, i) => (
                  <div key={i} style={{
                    background: flagBg[pt.flag],
                    border: `1px solid ${flagColors[pt.flag]}33`,
                    borderRadius: "10px",
                    padding: "0.75rem 1rem",
                    marginBottom: "8px",
                  }}>
                    <div style={{ fontSize: "0.82rem", fontWeight: "bold", color: flagColors[pt.flag], marginBottom: "3px" }}>
                      {flagEmoji[pt.flag]} {pt.clause}
                    </div>
                    <div style={{ fontSize: "0.83rem", color: "#3a3a2a", lineHeight: "1.5" }}>
                      {pt.explanation}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tips */}
            {result.tips?.length > 0 && (
              <>
                <p style={{ color: "#4a5e2a", fontWeight: "bold", fontSize: "0.85rem", margin: "0 0 6px" }}>💡 Tips:</p>
                <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
                  {result.tips.map((tip, i) => (
                    <li key={i} style={{ color: "#5a5a3a", fontSize: "0.88rem", marginBottom: "5px", lineHeight: "1.5" }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      <p style={{ marginTop: "2rem", color: "#8a8a6a", fontSize: "0.73rem", fontStyle: "italic" }}>
        Built with Zynd AI · Bot-a-thon Hackathon 2025
      </p>
    </main>
  );
}