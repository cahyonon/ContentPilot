import React, { useState } from "react";

interface CaptionGeneratorProps {
  platform: string;
  onApply: (caption: string) => void;
  currentCaption?: string;
}

export const CaptionGenerator: React.FC<CaptionGeneratorProps> = ({
  platform,
  onApply,
  currentCaption = "",
}) => {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("English");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ caption: string; hashtags: string[]; CTA: string } | null>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const res = await fetch("/api/ai/generate-caption", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          platform,
          language,
          prompt,
          productName: productName || undefined,
          description: description || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errData = await res.json();
        setError(errData.message || "Failed to generate caption");
      }
    } catch (err) {
      setError("Network error generating caption");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyResult = () => {
    if (!result) return;
    const fullText = `${result.caption}\n\n${result.hashtags.map((h) => `#${h}`).join(" ")}\n\n${result.CTA}`;
    onApply(fullText);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Product / Campaign Name
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. ContentPilot SaaS"
              className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
            >
              <option value="English">English</option>
              <option value="Indonesia">Indonesia</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Brief Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What makes your product or post special?"
              className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Additional Prompt (Optional)
            </label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. make it witty, emphasize promotion"
              className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-bold text-sm shadow transition"
          >
            {loading ? "Generating suggestions..." : "Generate AI Caption"}
          </button>
        </div>

        <div className="border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40 p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">AI Results Output</h4>
            {error && (
              <div className="p-3 bg-rose-50 text-rose-800 text-xs border border-rose-200 rounded-xl">
                {error}
              </div>
            )}
            {result ? (
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-3.5 shadow-sm">
                  <p className="font-medium text-slate-800 dark:text-slate-200">{result.caption}</p>
                  <p className="text-indigo-650 dark:text-indigo-400 mt-2 font-mono text-xs">
                    {result.hashtags.map((h) => `#${h}`).join(" ")}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-2 italic text-xs">
                    CTA: {result.CTA}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Enter details and click generate to populate AI-optimized captions.
              </p>
            )}
          </div>

          {result && (
            <button
              type="button"
              onClick={handleApplyResult}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow mt-4 transition"
            >
              Apply this caption to editor
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
