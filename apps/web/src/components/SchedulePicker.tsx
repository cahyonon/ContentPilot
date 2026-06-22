import React from "react";

interface SchedulePickerProps {
  scheduledAtLocal: string;
  timezone: string;
  onChangeLocal: (val: string) => void;
  onChangeTimezone: (val: string) => void;
}

export const SchedulePicker: React.FC<SchedulePickerProps> = ({
  scheduledAtLocal,
  timezone,
  onChangeLocal,
  onChangeTimezone,
}) => {
  const timezones = [
    { value: "Asia/Jakarta", label: "Asia/Jakarta (UTC+07:00)" },
    { value: "Asia/Singapore", label: "Asia/Singapore (UTC+08:00)" },
    { value: "Europe/London", label: "Europe/London (UTC+01:00 / DST)" },
    { value: "America/New_York", label: "America/New_York (UTC-04:00 / DST)" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Target Timezone
        </label>
        <select
          value={timezone}
          onChange={(e) => onChangeTimezone(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
        >
          {timezones.map((tz) => (
            <option key={tz.value} value={tz.value}>
              {tz.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Local Publish Date & Time
        </label>
        <input
          type="datetime-local"
          value={scheduledAtLocal}
          onChange={(e) => onChangeLocal(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-650"
        />
      </div>
    </div>
  );
};
