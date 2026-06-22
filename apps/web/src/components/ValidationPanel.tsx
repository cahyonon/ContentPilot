import React from "react";

interface ValidationPanelProps {
  errors: string[];
  warnings: string[];
  canSchedule: boolean;
  isValidated: boolean;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  errors,
  warnings,
  canSchedule,
  isValidated,
}) => {
  if (!isValidated) return null;

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 p-5 space-y-4">
      <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
        Pre-publishing Audit Validation
      </h3>

      {errors.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
            Critical Blocks ({errors.length})
          </p>
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl space-y-1.5">
            {errors.map((err, idx) => (
              <p key={idx} className="text-xs text-rose-800 dark:text-rose-300 flex items-start">
                <span className="mr-1.5 text-rose-500 font-bold">•</span>
                {err}
              </p>
            ))}
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
            Warnings ({warnings.length})
          </p>
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-xl space-y-1.5">
            {warnings.map((warn, idx) => (
              <p key={idx} className="text-xs text-amber-800 dark:text-amber-300 flex items-start">
                <span className="mr-1.5 text-amber-500 font-bold">•</span>
                {warn}
              </p>
            ))}
          </div>
        </div>
      )}

      {errors.length === 0 && warnings.length === 0 && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl text-center">
          <p className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
            ✓ Post passes all scheduling validations!
          </p>
        </div>
      )}

      <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100 dark:border-slate-700">
        <span className="text-slate-500">Status Check:</span>
        <span
          className={`font-bold px-2 py-0.5 rounded-full ${
            canSchedule
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
              : "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
          }`}
        >
          {canSchedule ? "READY TO SCHEDULE" : "BLOCKED"}
        </span>
      </div>
    </div>
  );
};
