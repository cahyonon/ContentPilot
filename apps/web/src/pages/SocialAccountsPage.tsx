import React, { useState } from "react";
import { useSocialAccounts } from "../hooks/useSocialAccounts";
import type { SocialAccount } from "../hooks/useSocialAccounts";
import { usePlans } from "../hooks/usePlans";
import { useAuthStore } from "../stores/auth.store";
import { 
  Music2, 
  Facebook, 
  Instagram, 
  Youtube, 
  Twitter, 
  Check, 
  AlertCircle, 
  Trash2, 
  Plus, 
  RefreshCw,
  X,
  Info,
  Loader2
} from "lucide-react";

export const SocialAccountsPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { currentPlan } = usePlans();
  const { 
    accounts, 
    isLoadingAccounts, 
    connect, 
    callback, 
    disconnect 
  } = useSocialAccounts();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [oauthStep, setOauthStep] = useState<"SELECT" | "AUTHORIZE" | "SUCCESS">("SELECT");
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [mockRedirectUrl, setMockRedirectUrl] = useState<string>("");
  const [mockState, setMockState] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const getPlatformIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes("tiktok")) return <Music2 className="h-6 w-6 text-black dark:text-white" />;
    if (p.includes("facebook")) return <Facebook className="h-6 w-6 text-blue-600" />;
    if (p.includes("instagram")) return <Instagram className="h-6 w-6 text-pink-600" />;
    if (p.includes("youtube")) return <Youtube className="h-6 w-6 text-red-600" />;
    if (p.includes("x") || p.includes("twitter")) return <Twitter className="h-6 w-6 text-slate-800 dark:text-slate-200" />;
    return <Info className="h-6 w-6 text-slate-400" />;
  };

  const getPlatformQuotaLimit = () => {
    const planName = currentPlan?.name?.toUpperCase() || "FREE";
    if (planName.includes("FREE")) return 1;
    if (planName.includes("CREATOR")) return 2;
    if (planName.includes("PRO")) return 5;
    if (planName.includes("AGENCY") || planName.includes("BUSINESS")) return 10;
    return 1;
  };

  const handleOpenConnect = () => {
    setErrorMessage(null);
    setOauthStep("SELECT");
    setSelectedPlatform(null);
    setIsModalOpen(true);
  };

  const handleSelectPlatform = async (platform: string) => {
    setSelectedPlatform(platform);
    setIsBusy(true);
    setErrorMessage(null);
    try {
      // 1. Call connect endpoint to check quota and generate authorization state
      const res = await connect(platform);
      setMockRedirectUrl(res.url);
      setMockState(res.state);
      setOauthStep("AUTHORIZE");
    } catch (err: any) {
      setErrorMessage(err.message || "Could not connect platform. Quota limit exceeded.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleAuthorizeSimulation = async () => {
    if (!selectedPlatform) return;
    setIsBusy(true);
    setErrorMessage(null);
    try {
      // 2. Simulate user authorization and callback code exchange
      const mockCode = `code_${Math.random().toString(36).substring(2, 10)}`;
      await callback({
        platform: selectedPlatform,
        code: mockCode,
        state: mockState
      });
      setOauthStep("SUCCESS");
    } catch (err: any) {
      setErrorMessage(err.message || "Authorization failed.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisconnect = async (accountId: string) => {
    if (!window.confirm("Are you sure you want to disconnect this account? This will remove all publishing configurations.")) return;
    try {
      await disconnect(accountId);
    } catch (err: any) {
      alert(err.message || "Failed to disconnect account.");
    }
  };

  const platformList = [
    { key: "TikTok", name: "TikTok Creator", color: "hover:border-black dark:hover:border-white" },
    { key: "Facebook Page", name: "Facebook Page", color: "hover:border-blue-500" },
    { key: "Instagram Business", name: "Instagram Business", color: "hover:border-pink-500" },
    { key: "YouTube Channel", name: "YouTube Channel", color: "hover:border-red-500" },
    { key: "X", name: "X / Twitter Account", color: "hover:border-slate-800 dark:hover:border-slate-200" }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Social Accounts</h1>
          <p className="text-sm text-slate-500">Connect and manage publishing credentials for your target platforms.</p>
        </div>
        <button
          onClick={handleOpenConnect}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none"
        >
          <Plus className="h-4 w-4" />
          <span>Connect Channel</span>
        </button>
      </div>

      {/* Quota Limits Banner */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2.5 text-slate-600 dark:text-slate-400">
          <Info className="h-4.5 w-4.5 text-indigo-600" />
          <span>
            Active Plan: <strong className="text-slate-800 dark:text-white capitalize">{currentPlan?.name || "FREE"}</strong>. 
            Limit is <strong>{getPlatformQuotaLimit()} active channels</strong> per social network platform.
          </span>
        </div>
        <span className="font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2 py-0.5 rounded">
          Total Channels: {accounts.length}
        </span>
      </div>

      {/* Loading state */}
      {isLoadingAccounts ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
          <span className="ml-3 text-sm text-slate-500 font-semibold">Loading connected channels...</span>
        </div>
      ) : accounts.length === 0 ? (
        /* Empty State */
        <div className="text-center py-16 bg-white dark:bg-slate-950 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="inline-flex p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-full text-indigo-600">
            <Info className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">No social accounts connected</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Connect your channels to schedule and publish social posts directly from your ContentPilot calendar feed.
            </p>
          </div>
          <button
            onClick={handleOpenConnect}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors"
          >
            Connect First Account
          </button>
        </div>
      ) : (
        /* Accounts Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="p-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div className="flex space-x-3.5 items-center">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-800">
                    {getPlatformIcon(account.platform)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[140px]">
                      {account.displayName || account.providerUsername}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono">{account.providerUsername}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    {account.status}
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center text-[10px] text-slate-400">
                <span>Sync: {account.lastSyncAt ? new Date(account.lastSyncAt).toLocaleString() : "Never"}</span>
                <button
                  onClick={() => handleDisconnect(account.id)}
                  className="text-slate-400 hover:text-red-500 transition-colors p-1"
                  title="Disconnect Channel"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Connection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 relative overflow-hidden">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* ERROR ALERT */}
            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-800 dark:text-rose-400 text-xs flex items-start space-x-2.5">
                <AlertCircle className="h-4.5 w-4.5 text-rose-600 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* STEP 1: SELECT PLATFORM */}
            {oauthStep === "SELECT" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Connect Social Platform</h3>
                  <p className="text-xs text-slate-500">Choose a platform to start integration authorization.</p>
                </div>

                <div className="space-y-2.5">
                  {platformList.map((platform) => (
                    <button
                      key={platform.key}
                      disabled={isBusy}
                      onClick={() => handleSelectPlatform(platform.key)}
                      className={`w-full p-3.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/60 rounded-xl flex items-center justify-between text-left transition-all ${platform.color}`}
                    >
                      <div className="flex items-center space-x-3">
                        {getPlatformIcon(platform.key)}
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {platform.name}
                        </span>
                      </div>
                      {isBusy && selectedPlatform === platform.key ? (
                        <Loader2 className="animate-spin h-4 w-4 text-indigo-600" />
                      ) : (
                        <Plus className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: AUTHORIZE SIMULATION */}
            {oauthStep === "AUTHORIZE" && (
              <div className="space-y-5 text-center py-4">
                <div className="inline-flex p-3.5 bg-indigo-50 dark:bg-indigo-950/30 rounded-full text-indigo-600">
                  {selectedPlatform && getPlatformIcon(selectedPlatform)}
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                    Simulate OAuth Connection
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                    ContentPilot is requesting read/write access to publish posts on your behalf on{" "}
                    <strong className="text-slate-700 dark:text-slate-300">{selectedPlatform}</strong>.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] text-slate-400 font-mono break-all text-left space-y-1">
                  <div><strong>Redirect URL:</strong> {mockRedirectUrl}</div>
                  <div><strong>State Token:</strong> {mockState}</div>
                </div>

                <div className="flex space-x-3.5">
                  <button
                    disabled={isBusy}
                    onClick={() => setOauthStep("SELECT")}
                    className="flex-1 py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={isBusy}
                    onClick={handleAuthorizeSimulation}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/60 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                  >
                    {isBusy && <Loader2 className="animate-spin h-3.5 w-3.5" />}
                    <span>Authorize App</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: SUCCESS */}
            {oauthStep === "SUCCESS" && (
              <div className="space-y-5 text-center py-4">
                <div className="inline-flex p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-full ring-4 ring-emerald-50 dark:ring-emerald-950/10">
                  <Check className="h-8 w-8 animate-bounce" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">Connection Successful!</h3>
                  <p className="text-xs text-slate-500">
                    Your {selectedPlatform} channel was connected and credentials have been securely encrypted.
                  </p>
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-950 text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
