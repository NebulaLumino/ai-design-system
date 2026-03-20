"use client";

import { useState } from "react";

const INDUSTRIES = ["SaaS / B2B", "E-commerce", "Health & Wellness", "Finance", "Education", "Creative / Portfolio", "Gaming", "Social Network", "Developer Tools", "Other"];
const VIBES = [
  { id: "modern", label: "Modern & Clean" },
  { id: "bold", label: "Bold & Vibrant" },
  { id: "minimal", label: "Minimal & Elegant" },
  { id: "playful", label: "Playful & Fun" },
  { id: "professional", label: "Professional & Corporate" },
  { id: "luxury", label: "Luxury & Premium" },
  { id: "dark", label: "Dark & Tech" },
  { id: "warm", label: "Warm & Friendly" },
];

function ColorSwatch({ color, name }: { color: { name: string; hex: string; usage: string }; name: string }) {
  return (
    <div className="flex items-center gap-3 bg-white/5 rounded-lg p-3">
      <div className="w-10 h-10 rounded-lg shrink-0 border border-white/10" style={{ backgroundColor: color.hex }} />
      <div className="min-w-0">
        <p className="text-white text-xs font-semibold truncate">{color.name}</p>
        <p className="text-indigo-300 text-xs font-mono">{color.hex}</p>
        <p className="text-slate-500 text-xs truncate">{color.usage}</p>
      </div>
    </div>
  );
}

interface DesignSystem {
  brand: string;
  industry: string;
  vibe: string;
  description?: string;
  colorPalette?: Record<string, { name: string; hex: string; usage: string }>;
  typography?: { headingFont?: string; bodyFont?: string; monoFont?: string; headingScale?: object };
  componentTokens?: object;
  tailwindConfig?: string;
  cssVariables?: string;
}

export default function Home() {
  const [brand, setBrand] = useState("");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [vibe, setVibe] = useState("modern");
  const [result, setResult] = useState<DesignSystem | null>(null);
  const [rawResult, setRawResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"preview" | "tailwind" | "css">("preview");

  const generate = async () => {
    if (!brand.trim()) { setError("Please enter a brand name."); return; }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand, industry, vibe }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed."); return; }
      if (typeof data.result === "object" && data.result !== null) {
        setResult(data.result as DesignSystem);
        setRawResult(JSON.stringify(data.result, null, 2));
      } else {
        setRawResult(String(data.result));
        try { setResult(JSON.parse(String(data.result))); } catch { setResult(null); }
      }
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  const copyTailwind = () => {
    if (result?.tailwindConfig) navigator.clipboard?.writeText(String(result.tailwindConfig));
  };
  const copyCSS = () => {
    if (result?.cssVariables) navigator.clipboard?.writeText(String(result.cssVariables));
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-pink-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🎨</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Design System Generator</h1>
            <p className="text-xs text-slate-400">Colors · Typography · Tokens · Tailwind · CSS</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white">Generate Your Design System 🎨</h2>
          <p className="text-slate-400 text-sm mt-1">Enter your brand and get a complete design system ready to use.</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white font-semibold text-sm block mb-2">🏷️ Brand Name *</label>
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Nova AI"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400" />
            </div>
            <div>
              <label className="text-white font-semibold text-sm block mb-2">🏭 Industry</label>
              <select value={industry} onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-pink-400">
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-white font-semibold text-sm block mb-3">✨ Vibe</label>
            <div className="flex flex-wrap gap-2">
              {VIBES.map((v) => (
                <button key={v.id} onClick={() => setVibe(v.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${vibe === v.id ? "bg-pink-600 border-pink-500/50 text-white" : "bg-white/5 border-white/10 text-slate-400 hover:text-white"}`}>
                  {v.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={generate} disabled={loading || !brand.trim()}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2">
            {loading ? <><span className="animate-spin text-xl">⚙️</span> Generating design system...</> : <><span>🎨</span> Generate Design System</>}
          </button>
        </div>

        {error && <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-5 py-3 text-red-300 text-sm">{error}</div>}

        {result && (
          <div className="space-y-5">
            <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/10 w-fit">
              {([["preview","🎨 Preview"],["tailwind","⚙️ Tailwind"],["css","📄 CSS"]] as const).map(([tab,label]) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab===tab?"bg-pink-600 text-white":"text-slate-400 hover:text-white"}`}>
                  {label}
                </button>
              ))}
            </div>

            {activeTab === "preview" && result && (
              <div className="space-y-5">
                {/* Brand Info */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <p className="text-white font-bold text-lg">{String(result.brand)}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{String(result.industry)} · {String(result.vibe)}</p>
                  {result.description && <p className="text-slate-300 text-sm mt-3 italic">"{String(result.description)}"</p>}
                </div>

                {/* Color Palette */}
                {result.colorPalette && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <p className="text-white font-bold text-sm mb-4">🎨 Color Palette</p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(result.colorPalette || {}).map(([name, color]) => (
                        <ColorSwatch key={name} name={name} color={color} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Typography */}
                {result.typography && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <p className="text-white font-bold text-sm mb-4">✏️ Typography</p>
                    <div className="space-y-2">
                      <div className="flex justify-between"><span className="text-slate-400 text-xs">Heading font</span><span className="text-white text-xs">{result.typography?.headingFont || ""}</span></div>
                      <div className="flex justify-between"><span className="text-slate-400 text-xs">Body font</span><span className="text-white text-xs">{result.typography?.bodyFont || ""}</span></div>
                      <div className="flex justify-between"><span className="text-slate-400 text-xs">Mono font</span><span className="text-white text-xs">{result.typography?.monoFont || ""}</span></div>
                      <div className="flex justify-between"><span className="text-slate-400 text-xs">Heading scale</span><span className="text-white text-xs">{JSON.stringify(result.typography?.headingScale || {})}</span></div>
                    </div>
                  </div>
                )}

                {/* Component Tokens */}
                {result.componentTokens && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <p className="text-white font-bold text-sm mb-4">🧩 Component Tokens</p>
                    <pre className="text-slate-300 text-xs whitespace-pre-wrap font-mono bg-black/20 rounded-lg p-3 overflow-auto">
                      {JSON.stringify(result.componentTokens, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {activeTab === "tailwind" && (
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex justify-between items-center px-5 py-3 bg-white/5 border-b border-white/10">
                  <p className="text-white font-semibold text-xs">tailwind.config.js excerpt</p>
                  <button onClick={copyTailwind} className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs">📋 Copy</button>
                </div>
                <pre className="p-5 text-cyan-300 text-xs font-mono overflow-auto whitespace-pre-wrap">{result.tailwindConfig || rawResult}</pre>
              </div>
            )}

            {activeTab === "css" && (
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex justify-between items-center px-5 py-3 bg-white/5 border-b border-white/10">
                  <p className="text-white font-semibold text-xs">CSS Custom Properties</p>
                  <button onClick={copyCSS} className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs">📋 Copy</button>
                </div>
                <pre className="p-5 text-green-300 text-xs font-mono overflow-auto whitespace-pre-wrap">{result.cssVariables || rawResult}</pre>
              </div>
            )}
          </div>
        )}

        <p className="text-center text-xs text-slate-600">AI Design System Generator · {new Date().getFullYear()} · DeepSeek</p>
      </div>
    </main>
  );
}
