import React from "react";

export interface SocialAccount {
  id: string;
  platform: string;
  providerUsername: string;
  displayName?: string;
  avatarUrl?: string;
  status: string;
}

interface DestinationSelectorProps {
  accounts: SocialAccount[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}

export const DestinationSelector: React.FC<DestinationSelectorProps> = ({
  accounts,
  selectedIds,
  onChange,
}) => {
  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "tiktok":
        return "border-slate-800 bg-slate-900 text-white hover:bg-slate-800";
      case "youtube":
        return "border-rose-600 bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100";
      case "instagram":
        return "border-pink-600 bg-pink-50 dark:bg-pink-950/20 text-pink-600 hover:bg-pink-100";
      default:
        return "border-slate-200 bg-slate-50 dark:bg-slate-800 text-slate-700 hover:bg-slate-100";
    }
  };

  if (accounts.length === 0) {
    return (
      <div className="p-8 text-center border border-dashed rounded-xl border-slate-200 dark:border-slate-700">
        <p className="text-sm text-slate-500 dark:text-slate-400">No active social accounts found.</p>
        <a
          href="/social-accounts"
          className="mt-3 inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow transition"
        >
          Connect Social Account
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {accounts.map((acc) => {
        const isSelected = selectedIds.includes(acc.id);
        return (
          <button
            key={acc.id}
            type="button"
            onClick={() => toggleSelect(acc.id)}
            className={`flex items-center p-4 border rounded-xl text-left transition select-none focus:outline-none ${
              isSelected
                ? "border-indigo-600 ring-2 ring-indigo-600/20 bg-indigo-50/40 dark:bg-indigo-950/20"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300"
            }`}
          >
            <div className="relative mr-3">
              <img
                src={acc.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${acc.providerUsername}`}
                alt={acc.displayName || acc.providerUsername}
                className="w-10 h-10 rounded-full border border-slate-100 dark:border-slate-700"
              />
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 text-[8px] flex items-center justify-center font-bold px-1 py-0.5 ${getPlatformColor(
                  acc.platform
                )}`}
              >
                {acc.platform.substring(0, 1).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                {acc.displayName || acc.providerUsername}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                @{acc.providerUsername}
              </p>
            </div>
            <div className="ml-2">
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-300 dark:border-slate-600"
                }`}
              >
                {isSelected && <span className="text-[10px]">✓</span>}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
