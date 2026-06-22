import React, { useState } from "react";

interface CommentGeneratorProps {
  onApply: (comments: { commentText: string; delaySeconds: number }[]) => void;
  planName: string;
}

export const CommentGenerator: React.FC<CommentGeneratorProps> = ({
  onApply,
  planName = "FREE",
}) => {
  const [quantity, setQuantity] = useState(1);
  const [language, setLanguage] = useState("English");
  const [ctaMode, setCtaMode] = useState("engagement");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState("");

  const normalizedPlan = planName.toUpperCase();

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const res = await fetch("/api/ai/generate-comment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          quantity,
          language,
          ctaMode,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResults(data);
      } else {
        const errData = await res.json();
        setError(errData.message || "Failed to generate comments");
      }
    } catch (err) {
      setError("Network error generating comments");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (results.length === 0) return;
    const formatted = results.map((comment, idx) => ({
      commentText: comment,
      delaySeconds: (idx + 1) * 30, // 30s step default
    }));
    onApply(formatted);
  };

  const getMaxAllowed = () => {
    if (normalizedPlan === "CREATOR") return 1;
    if (normalizedPlan === "PRO") return 3;
    if (normalizedPlan === "AGENCY") return 5;
    return 0;
  };

  const maxAllowed = getMaxAllowed();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          {maxAllowed === 0 ? (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40 rounded-xl text-xs">
              <p className="font-bold">Upgrade Required</p>
              <p className="mt-1">First Comment AI Generation is not supported on the FREE plan. Upgrading to CREATOR allows 1 comment, PRO allows 3 comments, and AGENCY allows 5 comments.</p>
              <a
                href="/subscription"
                className="mt-3 inline-block px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold"
              >
                Upgrade Plan
              </a>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Number of Comments (Max {maxAllowed} on {planName})
                </label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
                >
                  {Array.from({ length: maxAllowed }).map((_, idx) => (
                    <option key={idx + 1} value={idx + 1}>
                      {idx + 1} comment{idx > 0 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  CTA Mode
                </label>
                <select
                  value={ctaMode}
                  onChange={(e) => setCtaMode(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
                >
                  <option value="engagement">Engagement Hook</option>
                  <option value="sales">Sales Link Teaser</option>
                  <option value="generic">Social Conversation</option>
                </select>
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

              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-bold text-sm shadow transition"
              >
                {loading ? "Generating comments..." : "Generate first comments"}
              </button>
            </>
          )}
        </div>

        <div className="border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40 p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">Comment Outputs</h4>
            {error && (
              <div className="p-3 bg-rose-50 text-rose-800 text-xs border border-rose-200 rounded-xl">
                {error}
              </div>
            )}
            {results.length > 0 ? (
              <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
                {results.map((comment, index) => (
                  <div
                    key={index}
                    className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-sm text-xs"
                  >
                    <p className="font-semibold text-slate-850 dark:text-slate-200">Comment #{index + 1}</p>
                    <p className="text-slate-650 dark:text-slate-400 mt-1">{comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                First comment targets help hook engagement. Click generate to construct draft comments.
              </p>
            )}
          </div>

          {results.length > 0 && (
            <button
              type="button"
              onClick={handleApply}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow mt-4 transition"
            >
              Apply comments to publishing targets
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
