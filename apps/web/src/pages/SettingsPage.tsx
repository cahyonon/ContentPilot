import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { settingsSchema, SettingsFormData } from "../schemas/settings.schema";
import { useSettings } from "../hooks/useSettings";
import { useAuthStore } from "../stores/auth.store";

export const SettingsPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { settings, isLoadingSettings, updateSettings, isUpdatingSettings, updateSettingsError } = useSettings();
  const [saveSuccess, setSaveSuccess] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      fullName: user?.fullName || "",
      email: user?.email || "",
      country: user?.country || "Indonesia",
      timezone: user?.timezone || "Asia/Jakarta",
      language: user?.language || "id",
      dateFormat: "DD-MM-YYYY",
      weekStartDay: 1,
    },
  });

  const selectedCountry = watch("country");
  const currencyPreview = selectedCountry?.toLowerCase() === "indonesia" || selectedCountry?.toLowerCase() === "id" ? "IDR (Rp)" : "USD ($)";

  // Seed form values once user/settings data loaded
  useEffect(() => {
    if (user || settings) {
      reset({
        fullName: user?.fullName || settings?.fullName || "",
        email: user?.email || settings?.email || "",
        country: settings?.country || user?.country || "Indonesia",
        timezone: settings?.timezone || user?.timezone || "Asia/Jakarta",
        language: settings?.language || user?.language || "id",
        dateFormat: settings?.dateFormat || "DD-MM-YYYY",
        weekStartDay: settings?.weekStartDay !== undefined ? Number(settings.weekStartDay) : 1,
      });
    }
  }, [user, settings, reset]);

  // Adjust currency representation automatically based on country selection
  useEffect(() => {
    if (selectedCountry?.toLowerCase() === "indonesia" || selectedCountry?.toLowerCase() === "id") {
      setValue("timezone", "Asia/Jakarta");
      setValue("language", "id");
    } else if (selectedCountry) {
      setValue("timezone", "America/New_York");
      setValue("language", "en");
    }
  }, [selectedCountry, setValue]);

  const onSubmit = async (data: SettingsFormData) => {
    try {
      setSaveSuccess(false);
      await updateSettings(data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      console.error("Settings update submission error:", e);
    }
  };

  if (isLoadingSettings) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent"></div>
        <span className="ml-3 text-slate-500 font-semibold">Loading workspace settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings Control</h1>
        <p className="text-sm text-slate-500">Configure profile details, team workspace memberships, and regional settings.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {saveSuccess && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-200 dark:border-emerald-800/30">
            Workspace and regional settings saved successfully!
          </div>
        )}

        {updateSettingsError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-semibold border border-red-200 dark:border-red-800/30">
            {(updateSettingsError as Error).message || "An error occurred while updating settings."}
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-900 pb-2">
            Profile Credentials
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Workspace / Full Name</label>
              <input
                type="text"
                placeholder="Workspace name"
                className={`w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none focus:ring-2 ${
                  errors.fullName ? "border-red-500 focus:ring-red-200" : "focus:ring-indigo-100 dark:focus:ring-slate-800"
                }`}
                {...register("fullName")}
              />
              {errors.fullName && (
                <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Email Address</label>
              <input
                type="email"
                placeholder="name@company.com"
                className={`w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none focus:ring-2 ${
                  errors.email ? "border-red-500 focus:ring-red-200" : "focus:ring-indigo-100 dark:focus:ring-slate-800"
                }`}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Regional Settings Card */}
        <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-900 pb-2">
            Regional Localization
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Country</label>
              <select
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
                {...register("country")}
              >
                <option value="Indonesia">Indonesia</option>
                <option value="United States">United States</option>
                <option value="Singapore">Singapore</option>
                <option value="United Kingdom">United Kingdom</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Billing Currency</label>
              <input
                type="text"
                readOnly
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold cursor-not-allowed"
                value={currencyPreview}
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Timezone</label>
              <select
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
                {...register("timezone")}
              >
                <option value="Asia/Jakarta">Asia/Jakarta (UTC+7)</option>
                <option value="Asia/Singapore">Asia/Singapore (UTC+8)</option>
                <option value="America/New_York">America/New_York (UTC-5)</option>
                <option value="Europe/London">Europe/London (UTC+0)</option>
                <option value="UTC">UTC (Coordinated Universal Time)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Language</label>
              <select
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
                {...register("language")}
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English (US)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Date Format</label>
              <select
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
                {...register("dateFormat")}
              >
                <option value="DD-MM-YYYY">DD-MM-YYYY (e.g. 25-12-2026)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-12-25)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 12/25/2026)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Week Starts On</label>
              <select
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
                {...register("weekStartDay")}
              >
                <option value={1}>Monday</option>
                <option value={0}>Sunday</option>
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isUpdatingSettings}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-md transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
        >
          {isUpdatingSettings ? (
            <>
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
              <span>Saving settings...</span>
            </>
          ) : (
            <span>Save Settings</span>
          )}
        </button>
      </form>
    </div>
  );
};
