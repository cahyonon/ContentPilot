import React, { useEffect, useState } from "react";

interface TimezonePreviewProps {
  scheduledAtLocal: string;
  timezone: string;
}

export const TimezonePreview: React.FC<TimezonePreviewProps> = ({
  scheduledAtLocal,
  timezone,
}) => {
  const [previews, setPreviews] = useState<{
    utcPreview: string;
    localPreview: string;
  } | null>(null);

  useEffect(() => {
    if (scheduledAtLocal && timezone) {
      calculatePreviews();
    } else {
      setPreviews(null);
    }
  }, [scheduledAtLocal, timezone]);

  const calculatePreviews = () => {
    try {
      // Parse local time as numbers to prevent native browser offset intervention
      const matches = scheduledAtLocal.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
      if (!matches) return;

      const [_, year, month, day, hour, minute] = matches;
      const tempUtcDate = new Date(Date.UTC(
        parseInt(year, 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
        parseInt(hour, 10),
        parseInt(minute, 10)
      ));

      // Calculate offset dynamically based on selected timezone
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
      });

      const tzParts = formatter.formatToParts(tempUtcDate);
      const getVal = (type: string) => parseInt(tzParts.find(p => p.type === type)!.value, 10);
      const hourVal = getVal("hour");

      const tzTime = Date.UTC(
        getVal("year"),
        getVal("month") - 1,
        getVal("day"),
        hourVal === 24 ? 0 : hourVal,
        getVal("minute"),
        getVal("second")
      );

      const offsetMinutes = (tzTime - tempUtcDate.getTime()) / 60000;
      const utcTime = new Date(tempUtcDate.getTime() - offsetMinutes * 60 * 1000);

      setPreviews({
        utcPreview: utcTime.toISOString().replace("T", " ").substring(0, 19) + " UTC",
        localPreview: `${scheduledAtLocal.replace("T", " ")} (${timezone})`,
      });
    } catch (err) {
      setPreviews(null);
    }
  };

  if (!previews) return null;

  return (
    <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-5 space-y-3.5">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
        Publication Time Conversion
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm text-left">
          <p className="text-[10px] text-slate-400 font-bold uppercase">UTC Target Time</p>
          <p className="font-mono text-sm text-indigo-700 dark:text-indigo-400 mt-1">
            {previews.utcPreview}
          </p>
        </div>
        <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm text-left">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Selected Local Time</p>
          <p className="font-mono text-sm text-slate-700 dark:text-slate-300 mt-1">
            {previews.localPreview}
          </p>
        </div>
      </div>
    </div>
  );
};
