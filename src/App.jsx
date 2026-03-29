import { useState } from "react";

const COLORS = {
  navy: "#0B1F3A", gold: "#C9A84C", goldLight: "#E8C97A",
  cream: "#F9F5EE", slate: "#4A5568", green: "#2D7D52",
  red: "#C0392B", orange: "#E67E22", teal: "#1A6B72",
};

const defaultForm = {
  businessName: "",
  businessUrl: "",
  businessCategory: "",
  businessLocation: "",
  // Review data
  starRating: "",
  reviewCount: "",
  // Profile completeness
  hasHours: "",
  hasWebsite: "",
  hasDescription: "",
  hasServices: "",
  // Photos
  hasPhotos: "",
  photoCount: "",
  // Extra context
  additionalInfo: "",
};

// ─── Build the AI prompt from real user-entered data ─────────────────────────

function buildPrompt(form) {
  return `You are an expert Google Business Profile (GBP) optimization consultant working for LocalRankPro, a reputation management agency.

IMPORTANT RULES:
- Use ONLY the data provided below. Do NOT search the internet.
- Do NOT invent, assume, or guess any information not provided.
- Base every score and recommendation strictly on what is listed here.
- If data is missing for a category, score it low and recommend they add it.

BUSINESS DATA PROVIDED:
- Business Name: ${form.businessName}
- Website / GBP URL: ${form.businessUrl || "Not provided"}
- Category: ${form.businessCategory || "Not specified"}
- Location: ${form.businessLocation || "Not specified"}
- Star Rating: ${form.starRating || "Not provided"}
- Total Reviews: ${form.reviewCount || "Not provided"}
- Business Hours Listed: ${form.hasHours || "Unknown"}
- Website Linked to GBP: ${form.hasWebsite || "Unknown"}
- Business Description Written: ${form.hasDescription || "Unknown"}
- Services Listed: ${form.hasServices || "Unknown"}
- Has Photos: ${form.hasPhotos || "Unknown"}
- Number of Photos: ${form.photoCount || "Not provided"}
- Additional Notes: ${form.additionalInfo || "None"}

SCORING INSTRUCTIONS:
Score each category 0-100 based ONLY on the data above:
1. Profile Completeness — hours, website, description, services, categories all present?
2. Visual Content — photos present? how many?
3. Reviews & Reputation — star rating and review count provided
4. Posts & Updates — cannot assess from data, score 30 and recommend adding posts
5. Q&A Management — cannot assess from data, score 30 and recommend managing Q&A
6. Local SEO Signals — based on category, location, website presence

Return ONLY a valid JSON object, no markdown, no backticks:
{
  "overall_score": 72,
  "grade": "B",
  "summary": "2-3 sentence executive summary based strictly on the data provided",
  "scores": {
    "profile_completeness": 85,
    "visual_content": 60,
    "reviews_reputation": 75,
    "posts_updates": 30,
    "qa_management": 30,
    "local_seo_signals": 70
  },
  "strengths": ["specific strength based on data", "another strength"],
  "weaknesses": ["specific weakness based on data", "another weakness"],
  "opportunities": ["specific opportunity based on data", "another opportunity"],
  "recommendations": [
    {
      "category": "Reviews & Reputation",
      "priority": "high",
      "title": "Short title",
      "description": "Specific actionable recommendation based only on the data provided",
      "impact": "high"
    }
  ]
}`;
}

// ─── UI Helpers ───────────────────────────────────────────────────────────────

function ScoreRing({ score, size = 100 }) {
  const r = 40, cx = 50, cy = 50;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(Math.max(score, 0), 100);
  const offset = circ - (pct / 100) * circ;
  const color = score >= 80 ? COLORS.green : score >= 60 ? COLORS.gold : score >= 40 ? COLORS.orange : COLORS.red;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E2E8F0" strokeWidth="10" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="10"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dashoffset 1s ease" }} />
      <text x="50" y="46" textAnchor="middle" fontSize="20" fontWeight="700" fill={COLORS.navy} fontFamily="Georgia, serif">{score}</text>
      <text x="50" y="60" textAnchor="middle" fontSize="9" fill={COLORS.slate}>/ 100</text>
    </svg>
  );
}

function ScoreBar({ label, score }) {
  const color = score >= 80 ? COLORS.green : score >= 60 ? COLORS.gold : score >= 40 ? COLORS.orange : COLORS.red;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: COLORS.slate }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{score}</span>
      </div>
      <div style={{ background: "#E2E8F0", borderRadius: 4, height: 8, overflow: "hidden" }}>
        <div style={{ width: `${score}%`, background: color, height: "100%", borderRadius: 4, transition: "width 1s ease" }} />
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, hint, type = "text" }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: COLORS.navy, marginBottom: 4, letterSpacing: "0.07em", textTransform: "uppercase" }}>{label}</label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: "100%", padding: "8px 11px", border: "1px solid #CBD5E0", borderRadius: 6, fontSize: 13, color: COLORS.navy, background: "#fff", boxSizing: "border-box", outline: "none", fontFamily: "inherit" }}
      />
      {hint && <div style={{ fontSize: 10, color: "#A0AEC0", marginTop: 3 }}>{hint}</div>}
    </div>
  );
}

function YesNo({ label, value, onChange, hint }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: COLORS.navy, marginBottom: 6, letterSpacing: "0.07em", textTransform: "uppercase" }}>{label}</label>
      <div style={{ display: "flex", gap: 8 }}>
        {["Yes", "No", "Not Sure"].map(opt => (
          <button key={opt} onClick={() => onChange(opt)}
            style={{ padding: "6px 14px", borderRadius: 6, border: `1.5px solid ${value === opt ? COLORS.navy : "#CBD5E0"}`, background: value === opt ? COLORS.navy : "#fff", color: value === opt ? "#fff" : COLORS.slate, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            {opt}
          </button>
        ))}
      </div>
      {hint && <div style={{ fontSize: 10, color: "#A0AEC0", marginTop: 3 }}>{hint}</div>}
    </div>
  );
}

function Card({ children, style = {} }) {
  return <div style={{ background: "#fff", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 16, ...style }}>{children}</div>;
}

function SectionTitle({ children }) {
  return <h2 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>{children}</h2>;
}

function PriorityBadge({ priority }) {
  const map = { high: ["#FFF0F0", COLORS.red, "🔴"], medium: ["#FFFBF0", COLORS.orange, "🟡"], low: ["#F0FFF4", COLORS.green, "🟢"] };
  const [bg, color, dot] = map[priority] || map.low;
  return <span style={{ fontSize: 10, fontWeight: 700, background: bg, color, padding: "2px 8px", borderRadius: 20 }}>{dot} {priority.toUpperCase()}</span>;
}

// ─── Results View ─────────────────────────────────────────────────────────────

function Results({ result, form, onReset }) {
  const scoreLabels = {
    profile_completeness: "Profile Completeness",
    visual_content: "Visual Content",
    reviews_reputation: "Reviews & Reputation",
    posts_updates: "Posts & Updates",
    qa_management: "Q&A Management",
    local_seo_signals: "Local SEO Signals",
  };

  const highRecs = result.recommendations?.filter(r => r.priority === "high") || [];
  const medRecs = result.recommendations?.filter(r => r.priority === "medium") || [];
  const lowRecs = result.recommendations?.filter(r => r.priority === "low") || [];

  return (
    <div className="fade-in" style={{ maxWidth: 780, margin: "0 auto", padding: "24px 20px 60px" }}>

      {/* Header */}
      <div style={{ background: COLORS.navy, borderRadius: 16, padding: "32px 36px", marginBottom: 24, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -30, right: -30, width: 140, height: 140, borderRadius: "50%", border: `28px solid ${COLORS.gold}15` }} />
        <div style={{ fontSize: 10, letterSpacing: "0.16em", color: COLORS.gold, fontFamily: "monospace", marginBottom: 8, textTransform: "uppercase" }}>LocalRankPro · GBP Audit Report</div>
        <h1 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 700, color: "#fff", fontFamily: "Georgia, serif" }}>{form.businessName}</h1>
        <div style={{ fontSize: 12, color: "#718096", marginBottom: 24 }}>{form.businessCategory} {form.businessLocation && `· ${form.businessLocation}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <ScoreRing score={result.overall_score} size={110} />
          <div>
            <div style={{ fontSize: 13, color: "#A0AEC0", marginBottom: 4 }}>Overall GBP Score</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.goldLight, fontFamily: "Georgia, serif" }}>
              {result.overall_score >= 80 ? "Excellent" : result.overall_score >= 60 ? "Good" : result.overall_score >= 40 ? "Needs Work" : "Critical"}
            </div>
            <div style={{ fontSize: 13, color: "#CBD5E0", marginTop: 8, lineHeight: 1.6, maxWidth: 400 }}>{result.summary}</div>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <Card>
        <SectionTitle>📊 Score Breakdown</SectionTitle>
        {Object.entries(result.scores || {}).map(([key, val]) => (
          <ScoreBar key={key} label={scoreLabels[key] || key} score={val} />
        ))}
      </Card>

      {/* Strengths / Weaknesses / Opportunities */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
        {[
          ["✅ Strengths", result.strengths, COLORS.green, "#F0FFF4", "#9AE6B4"],
          ["⚠️ Weaknesses", result.weaknesses, COLORS.red, "#FFF0F0", "#FC8181"],
          ["💡 Opportunities", result.opportunities, COLORS.orange, "#FFFBF0", "#F6AD55"],
        ].map(([title, items, color, bg, border]) => (
          <div key={title} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: "16px 18px" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color, marginBottom: 10 }}>{title}</div>
            <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {(items || []).map((item, i) => (
                <li key={i} style={{ fontSize: 11, color: COLORS.slate, marginBottom: 6, lineHeight: 1.55, display: "flex", gap: 6 }}>
                  <span style={{ color, flexShrink: 0 }}>•</span>{item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      <Card>
        <SectionTitle>🎯 Recommendations ({result.recommendations?.length || 0} total)</SectionTitle>
        {[["High Priority", highRecs], ["Medium Priority", medRecs], ["Low Priority", lowRecs]].map(([label, recs]) =>
          recs.length > 0 ? (
            <div key={label} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slate, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {recs.map((rec, i) => (
                  <div key={i} style={{ border: "1px solid #E2E8F0", borderRadius: 8, padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <PriorityBadge priority={rec.priority} />
                      <span style={{ fontSize: 11, color: "#A0AEC0" }}>{rec.category}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, marginBottom: 4 }}>{rec.title}</div>
                    <div style={{ fontSize: 12, color: COLORS.slate, lineHeight: 1.65 }}>{rec.description}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null
        )}
      </Card>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onReset}
          style={{ flex: 1, padding: 13, borderRadius: 8, border: `1.5px solid ${COLORS.navy}`, background: "transparent", color: COLORS.navy, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          ← Run New Audit
        </button>
        <button onClick={() => window.print()}
          style={{ flex: 1, padding: 13, borderRadius: 8, border: "none", background: COLORS.navy, color: COLORS.gold, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          🖨 Print / Save PDF
        </button>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.businessName.trim()) { setError("Please enter a business name."); return; }
    if (!form.starRating) { setError("Please enter the star rating — this is required for an accurate audit."); return; }
    setError(""); setLoading(true);
    try {
      const prompt = buildPrompt(form);
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Server error"); }
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError("Audit failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#F7FAFC", gap: 20 }}>
        <div style={{ width: 56, height: 56, border: `4px solid #E2E8F0`, borderTopColor: COLORS.gold, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>Running GBP Audit...</div>
        <div style={{ fontSize: 12, color: COLORS.slate }}>Analyzing profile data and generating recommendations</div>
      </div>
    );
  }

  if (result) {
    return (
      <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: "#F7FAFC" }}>
        <div className="no-print" style={{ background: COLORS.navy, padding: "11px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold, fontFamily: "Georgia, serif" }}>LocalRankPro · GBP Auditor</span>
          <button onClick={() => { setResult(null); setForm(defaultForm); }}
            style={{ padding: "6px 14px", borderRadius: 6, border: `1px solid ${COLORS.gold}`, background: "transparent", color: COLORS.gold, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            ← New Audit
          </button>
        </div>
        <Results result={result} form={form} onReset={() => { setResult(null); setForm(defaultForm); }} />
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: "#F7FAFC" }}>
      {/* Nav */}
      <div style={{ background: COLORS.navy, padding: "11px 24px" }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold, fontFamily: "Georgia, serif" }}>LocalRankPro · GBP Auditor</span>
      </div>

      <div style={{ maxWidth: 680, margin: "28px auto", padding: "0 20px 60px" }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>Google Business Profile Audit</h1>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.slate }}>Fill in the business details below. The AI will score the profile and generate accurate recommendations based only on what you enter.</p>
        </div>

        {/* Business Info */}
        <Card>
          <SectionTitle>🏢 Business Info</SectionTitle>
          <Field label="Business Name *" value={form.businessName} onChange={set("businessName")} placeholder="e.g. Sunrise Dental Group" />
          <Field label="GBP URL or Website" value={form.businessUrl} onChange={set("businessUrl")} placeholder="https://g.co/... or https://www.business.com" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Business Category" value={form.businessCategory} onChange={set("businessCategory")} placeholder="e.g. Dentist, Plumber" />
            <Field label="Business Location" value={form.businessLocation} onChange={set("businessLocation")} placeholder="e.g. Orlando, FL" />
          </div>
        </Card>

        {/* Reviews */}
        <Card>
          <SectionTitle>⭐ Reviews & Ratings</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Star Rating *" value={form.starRating} onChange={set("starRating")} placeholder="e.g. 3.2" type="number" hint="Enter the actual rating from Google" />
            <Field label="Total Review Count" value={form.reviewCount} onChange={set("reviewCount")} placeholder="e.g. 47" type="number" hint="Total number of reviews on Google" />
          </div>
        </Card>

        {/* Profile Completeness */}
        <Card>
          <SectionTitle>📋 Profile Completeness</SectionTitle>
          <YesNo label="Business Hours Listed on GBP?" value={form.hasHours} onChange={set("hasHours")} />
          <YesNo label="Website Linked to GBP?" value={form.hasWebsite} onChange={set("hasWebsite")} />
          <YesNo label="Business Description Written?" value={form.hasDescription} onChange={set("hasDescription")} />
          <YesNo label="Services Listed on GBP?" value={form.hasServices} onChange={set("hasServices")} />
        </Card>

        {/* Photos */}
        <Card>
          <SectionTitle>📷 Photos</SectionTitle>
          <YesNo label="Does the profile have photos?" value={form.hasPhotos} onChange={set("hasPhotos")} />
          {form.hasPhotos === "Yes" && (
            <Field label="Approximately how many photos?" value={form.photoCount} onChange={set("photoCount")} placeholder="e.g. 12" type="number" />
          )}
        </Card>

        {/* Additional Notes */}
        <Card>
          <SectionTitle>📝 Additional Notes (Optional)</SectionTitle>
          <div>
            <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: COLORS.navy, marginBottom: 4, letterSpacing: "0.07em", textTransform: "uppercase" }}>Any specific concerns or context?</label>
            <textarea
              value={form.additionalInfo}
              onChange={e => setForm(f => ({ ...f, additionalInfo: e.target.value }))}
              placeholder="e.g. Client hasn't posted in 6 months, recently changed business name, getting lots of negative reviews about wait times..."
              rows={4}
              style={{ width: "100%", padding: "8px 11px", border: "1px solid #CBD5E0", borderRadius: 6, fontSize: 13, color: COLORS.navy, background: "#fff", boxSizing: "border-box", resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.6 }}
            />
          </div>
        </Card>

        {error && <div style={{ fontSize: 12, color: COLORS.red, marginBottom: 12, padding: "10px 14px", background: "#FFF0F0", borderRadius: 8, border: "1px solid #FC8181" }}>{error}</div>}

        <button onClick={handleSubmit}
          style={{ width: "100%", padding: 14, borderRadius: 8, border: "none", background: COLORS.navy, color: COLORS.gold, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
          ✨ Run GBP Audit
        </button>
      </div>
    </div>
  );
}
