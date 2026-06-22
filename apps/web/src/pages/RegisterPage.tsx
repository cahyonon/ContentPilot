import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../schemas/auth.schema";
import type { RegisterFormData } from "../schemas/auth.schema";
import { useAuth } from "../hooks/useAuth";

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: signup, isRegistering, registerError } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      country: "Indonesia",
      timezone: "Asia/Jakarta",
      preferredLanguage: "id",
    },
  });

  const selectedCountry = watch("country");
  const currencyPreview = selectedCountry?.toLowerCase() === "indonesia" || selectedCountry?.toLowerCase() === "id" ? "IDR (Rp)" : "USD ($)";

  // Automatically adjust timezone and language when country changes
  useEffect(() => {
    if (selectedCountry?.toLowerCase() === "indonesia" || selectedCountry?.toLowerCase() === "id") {
      setValue("timezone", "Asia/Jakarta");
      setValue("preferredLanguage", "id");
    } else {
      setValue("timezone", "America/New_York");
      setValue("preferredLanguage", "en");
    }
  }, [selectedCountry, setValue]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirmPassword, ...registerPayload } = data;
      await signup(registerPayload);
      navigate("/dashboard");
    } catch (e) {
      console.error("Registration submission error:", e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Create Account</h2>
        <p className="text-sm text-slate-500">Configure your workspace settings</p>
      </div>

      {registerError && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium border border-red-200 dark:border-red-800/30">
          {(registerError as Error).message || "Registration failed. Email might already exist."}
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Workspace / Full Name</label>
          <input
            type="text"
            placeholder="My Workspace"
            className={`w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none focus:ring-2 ${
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
            className={`w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none focus:ring-2 ${
              errors.email ? "border-red-500 focus:ring-red-200" : "focus:ring-indigo-100 dark:focus:ring-slate-800"
            }`}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none focus:ring-2 ${
                errors.password ? "border-red-500 focus:ring-red-200" : "focus:ring-indigo-100 dark:focus:ring-slate-800"
              }`}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none focus:ring-2 ${
                errors.confirmPassword ? "border-red-500 focus:ring-red-200" : "focus:ring-indigo-100 dark:focus:ring-slate-800"
              }`}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Country</label>
            <select
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
              {...register("country")}
            >
              <option value="Indonesia">Indonesia</option>
              <option value="United States">United States</option>
              <option value="Singapore">Singapore</option>
              <option value="United Kingdom">United Kingdom</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Currency (Locked)</label>
            <input
              type="text"
              readOnly
              className="w-full px-3 py-2 border rounded-lg bg-slate-100 dark:bg-slate-850 border-slate-200 dark:border-slate-750 text-slate-500 dark:text-slate-400 font-semibold cursor-not-allowed"
              value={currencyPreview}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Timezone</label>
            <select
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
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
              className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-950 dark:text-slate-50 outline-none"
              {...register("preferredLanguage")}
            >
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English (US)</option>
            </select>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isRegistering}
        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-md transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
      >
        {isRegistering ? (
          <>
            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
            <span>Creating Workspace...</span>
          </>
        ) : (
          <span>Create Workspace</span>
        )}
      </button>

      <div className="text-center text-xs text-slate-500">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="text-indigo-500 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
        >
          Sign In
        </button>
      </div>
    </form>
  );
};
