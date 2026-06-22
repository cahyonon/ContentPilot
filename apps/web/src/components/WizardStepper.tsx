import React from "react";

interface WizardStepperProps {
  currentStep: number;
  totalSteps?: number;
  onStepClick?: (step: number) => void;
}

export const WizardStepper: React.FC<WizardStepperProps> = ({
  currentStep,
  totalSteps = 6,
  onStepClick,
}) => {
  const steps = [
    { num: 1, label: "Platforms" },
    { num: 2, label: "Media" },
    { num: 3, label: "Caption AI" },
    { num: 4, label: "Comment AI" },
    { num: 5, label: "Preview" },
    { num: 6, label: "Scheduler" },
  ];

  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4 gap-4 overflow-x-auto">
      {steps.map((s, idx) => {
        const isCompleted = s.num < currentStep;
        const isActive = s.num === currentStep;

        return (
          <React.Fragment key={s.num}>
            <button
              onClick={() => onStepClick?.(s.num)}
              disabled={s.num > currentStep && !isCompleted}
              className={`flex items-center space-x-2.5 text-left focus:outline-none transition ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400 font-bold"
                  : isCompleted
                  ? "text-emerald-600 dark:text-emerald-400 font-semibold cursor-pointer"
                  : "text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  isActive
                    ? "bg-indigo-600 text-white dark:bg-indigo-500"
                    : isCompleted
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600"
                }`}
              >
                {isCompleted ? "✓" : s.num}
              </div>
              <span className="text-xs tracking-wide whitespace-nowrap">{s.label}</span>
            </button>
            {idx < steps.length - 1 && (
              <div className="hidden md:block flex-1 h-[2px] bg-slate-100 dark:bg-slate-700 mx-2 min-w-[20px]" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
