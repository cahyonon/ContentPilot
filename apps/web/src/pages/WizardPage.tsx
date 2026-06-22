import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSocialAccounts } from "../hooks/useSocialAccounts";
import { usePlans } from "../hooks/usePlans";
import { WizardStepper } from "../components/WizardStepper";
import { DestinationSelector } from "../components/DestinationSelector";
import { MediaSelectorModal } from "../components/MediaSelectorModal";
import { CaptionGenerator } from "../components/CaptionGenerator";
import { CommentGenerator } from "../components/CommentGenerator";
import { SchedulePicker } from "../components/SchedulePicker";
import { TimezonePreview } from "../components/TimezonePreview";
import { ValidationPanel } from "../components/ValidationPanel";

export const WizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { accounts } = useSocialAccounts();
  const { currentPlan } = usePlans();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("My Brand Campaign");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaCount, setMediaCount] = useState(0);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [comments, setComments] = useState<{ commentText: string; delaySeconds: number }[]>([]);
  const [scheduledAtLocal, setScheduledAtLocal] = useState("");
  const [timezone, setTimezone] = useState("Asia/Jakarta");

  const [validation, setValidation] = useState<{
    errors: string[];
    warnings: string[];
    canSchedule: boolean;
    isValidated: boolean;
  }>({
    errors: [],
    warnings: [],
    canSchedule: false,
    isValidated: false,
  });

  const [submitting, setSubmitting] = useState(false);

  // Auto-fill a default time (1 day from now) on load
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);
    // Format to YYYY-MM-DDTHH:mm
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");
    const hours = String(tomorrow.getHours()).padStart(2, "0");
    const minutes = String(tomorrow.getMinutes()).padStart(2, "0");
    setScheduledAtLocal(`${year}-${month}-${day}T${hours}:${minutes}`);
  }, []);

  const handleNextStep = () => {
    if (step < 6) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const runValidationCheck = async () => {
    try {
      const token = localStorage.getItem("token");
      const destinations = selectedIds.map((id) => {
        const acc = accounts.find((a) => a.id === id);
        return { socialAccountId: id, platform: acc?.platform || "" };
      });

      const res = await fetch("/api/posts/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          caption,
          destinations,
          mediaUrls: mediaUrl ? [mediaUrl] : [],
          scheduledAtLocal,
          timezone,
        }),
      });

      if (res.ok) {
        const body = await res.json();
        setValidation({
          errors: body.errors || [],
          warnings: body.warnings || [],
          canSchedule: body.canSchedule,
          isValidated: true,
        });
      }
    } catch (err) {
      console.error("Failed to run audit validations", err);
    }
  };

  const handleSaveDraft = async () => {
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      const destinations = selectedIds.map((id) => {
        const acc = accounts.find((a) => a.id === id);
        return {
          socialAccountId: id,
          platform: acc?.platform || "",
          platformAccountId: acc?.providerUsername || "",
        };
      });

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          caption,
          mediaUrl: mediaUrl || null,
          mediaCount,
          status: "DRAFT",
          destinations,
          comments,
          scheduledAtLocal: scheduledAtLocal || undefined,
          timezone,
        }),
      });

      if (res.ok) {
        navigate("/wizard-success?status=draft");
      } else {
        const err = await res.json();
        alert(err.message || "Failed to save draft post.");
      }
    } catch (err) {
      alert("Error saving draft post.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSchedulePost = async () => {
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      const destinations = selectedIds.map((id) => {
        const acc = accounts.find((a) => a.id === id);
        return {
          socialAccountId: id,
          platform: acc?.platform || "",
          platformAccountId: acc?.providerUsername || "",
        };
      });

      // 1. Create Draft first
      const createRes = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          caption,
          mediaUrl: mediaUrl || null,
          mediaCount,
          status: "DRAFT",
          destinations,
          comments,
          scheduledAtLocal: scheduledAtLocal || undefined,
          timezone,
        }),
      });

      if (!createRes.ok) {
        const err = await createRes.json();
        alert(err.message || "Failed to save post configurations.");
        setSubmitting(false);
        return;
      }

      const post = await createRes.json();

      // 2. Schedule the post
      const scheduleRes = await fetch(`/api/posts/${post.id}/schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          timezone,
        }),
      });

      if (scheduleRes.ok) {
        navigate("/wizard-success?status=scheduled");
      } else {
        const err = await scheduleRes.json();
        alert(err.message || "Failed to validate post schedule.");
      }
    } catch (err) {
      alert("Error scheduling post.");
    } finally {
      setSubmitting(false);
    }
  };

  // Preview styling platform selectors helper
  const firstSelectedAccount = accounts.find((a) => selectedIds.includes(a.id));
  const activePlatform = firstSelectedAccount?.platform || "tiktok";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Create Multi-Channel Post</h1>
          <p className="text-sm text-slate-500">Configure media, captions, and timezones to schedule publishes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/posts")}
            className="px-4 py-2 border rounded-xl text-xs font-semibold text-slate-650 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Exit Wizard
          </button>
        </div>
      </div>

      <WizardStepper currentStep={step} onStepClick={setStep} />

      <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-lg text-slate-850 dark:text-white">Step 1: Choose Destinations</h3>
              <p className="text-xs text-slate-500">Select connected networks where you want this post published.</p>
            </div>
            <div className="py-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Internal Post Campaign Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. June Product Launch Teaser"
                className="w-full sm:max-w-md px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
              />
            </div>
            <DestinationSelector
              accounts={accounts}
              selectedIds={selectedIds}
              onChange={setSelectedIds}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-lg text-slate-850 dark:text-white">Step 2: Media Selection</h3>
              <p className="text-xs text-slate-500">Pick image or video assets from your gallery vault.</p>
            </div>
            <div className="p-8 border border-dashed rounded-2xl border-slate-200 dark:border-slate-700 text-center bg-slate-50 dark:bg-slate-900/20 max-w-lg mx-auto space-y-4">
              {mediaUrl ? (
                <div className="space-y-3">
                  <div className="aspect-video max-w-xs mx-auto rounded-xl overflow-hidden border border-slate-200 bg-white dark:bg-slate-900">
                    <img src={mediaUrl} alt="Attached Preview" className="w-full h-full object-cover" />
                  </div>
                  <p className="text-xs text-emerald-600 font-bold">✓ 1 Asset Selected from Vault</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No media attached yet.</p>
              )}
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(true)}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                Browse Media Vault
              </button>
            </div>

            <MediaSelectorModal
              isOpen={isMediaModalOpen}
              onClose={() => setIsMediaModalOpen(false)}
              onSelect={(url, count) => {
                setMediaUrl(url);
                setMediaCount(count);
              }}
              selectedUrl={mediaUrl}
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-lg text-slate-850 dark:text-white">Step 3: Caption Editor</h3>
              <p className="text-xs text-slate-500">Draft caption manually or generate suggestions using AI.</p>
            </div>

            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write your campaign details or click the AI caption assistant below..."
              className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
            />

            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-3">
                AI Caption Suggestions Assistant
              </h4>
              <CaptionGenerator
                platform={selectedIds.length > 0 ? activePlatform : "tiktok"}
                onApply={setCaption}
                currentCaption={caption}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-lg text-slate-850 dark:text-white">Step 4: Post First Comments</h3>
              <p className="text-xs text-slate-500">Set up automatic responses scheduled shortly after the post goes live.</p>
            </div>

            <div className="space-y-3">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Connected Comments Queue ({comments.length})
              </span>
              {comments.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No comments created yet.</p>
              ) : (
                <div className="space-y-2">
                  {comments.map((comm, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-900/50 border rounded-xl flex justify-between items-center text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-400 mr-2">#{idx + 1}</span>
                        {comm.commentText}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-indigo-650 font-bold bg-indigo-50 dark:bg-indigo-950/20 px-2 py-0.5 rounded">
                          Delay: {comm.delaySeconds}s
                        </span>
                        <button
                          type="button"
                          onClick={() => setComments(comments.filter((_, i) => i !== idx))}
                          className="text-[10px] text-rose-600 hover:text-rose-700 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-3">
                AI First Comment Generator
              </h4>
              <CommentGenerator
                planName={currentPlan?.name || "FREE"}
                onApply={setComments}
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-lg text-slate-850 dark:text-white">Step 5: Live Feed Mobile Preview</h3>
              <p className="text-xs text-slate-500">Preview simulated appearance on mobile feeds.</p>
            </div>

            <div className="flex justify-center py-6">
              {activePlatform.toLowerCase() === "tiktok" ? (
                <div className="w-[300px] aspect-[9/16] rounded-[36px] bg-slate-950 border-[6px] border-slate-800 shadow-xl overflow-hidden relative text-white flex flex-col justify-end">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none z-10"></div>
                  {mediaUrl ? (
                    <img src={mediaUrl} className="absolute inset-0 w-full h-full object-cover" alt="Simulated TikTok media" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60">
                      <p className="text-xs text-slate-500">No media attached</p>
                    </div>
                  )}
                  <div className="p-4 relative z-20 space-y-2">
                    <p className="text-xs font-bold">@CreatorWorkspace</p>
                    <p className="text-[10px] text-slate-300 line-clamp-3">{caption}</p>
                    <p className="text-[9px] text-indigo-400 font-mono">#ContentPilot #digitalmarketing</p>
                  </div>
                </div>
              ) : (
                <div className="w-[380px] rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden flex flex-col text-slate-850">
                  <div className="p-3 border-b border-slate-150 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                    <div>
                      <p className="text-xs font-bold">CreatorWorkspace Channel</p>
                      <p className="text-[9px] text-slate-400">Sponsored</p>
                    </div>
                  </div>
                  {mediaUrl ? (
                    <div className="aspect-video w-full bg-slate-150">
                      <img src={mediaUrl} className="w-full h-full object-cover" alt="Simulated Youtube media" />
                    </div>
                  ) : (
                    <div className="aspect-video w-full flex items-center justify-center bg-slate-100">
                      <p className="text-xs text-slate-400">No video media selected</p>
                    </div>
                  )}
                  <div className="p-4 space-y-1">
                    <p className="text-xs font-bold leading-tight">{title || "Campaign Headline Title"}</p>
                    <p className="text-[10px] text-slate-500 leading-normal line-clamp-2">{caption}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h3 className="font-bold text-lg text-slate-850 dark:text-white">Step 6: Timezone & Scheduling</h3>
              <p className="text-xs text-slate-500">Target release parameters and run audit checks.</p>
            </div>

            <SchedulePicker
              scheduledAtLocal={scheduledAtLocal}
              timezone={timezone}
              onChangeLocal={setScheduledAtLocal}
              onChangeTimezone={setTimezone}
            />

            <TimezonePreview
              scheduledAtLocal={scheduledAtLocal}
              timezone={timezone}
            />

            <button
              type="button"
              onClick={runValidationCheck}
              className="py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl text-xs font-bold dark:text-white transition"
            >
              Run Pre-publish Audit Checks
            </button>

            <ValidationPanel
              errors={validation.errors}
              warnings={validation.warnings}
              canSchedule={validation.canSchedule}
              isValidated={validation.isValidated}
            />
          </div>
        )}

        <div className="flex justify-between items-center pt-6 border-t border-slate-150 dark:border-slate-700">
          <button
            type="button"
            onClick={handlePrevStep}
            disabled={step <= 1}
            className="px-4 py-2 border rounded-xl text-xs font-bold disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-white"
          >
            ← Previous Step
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={submitting}
              className="px-4 py-2 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50/50 rounded-xl text-xs font-bold"
            >
              Save Draft
            </button>
            {step === 6 ? (
              <button
                type="button"
                onClick={handleSchedulePost}
                disabled={submitting || !validation.canSchedule}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 disabled:bg-slate-300 disabled:text-slate-500 text-white rounded-xl text-xs font-bold shadow-md transition"
              >
                {submitting ? "Processing..." : "Schedule Post"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextStep}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow transition"
              >
                Next Step →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
