import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../schemas/auth.schema";
import type { LoginFormData } from "../schemas/auth.schema";
import { useAuth } from "../hooks/useAuth";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoggingIn, loginError } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@contentpilot.io",
      password: "password123",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data);
      navigate("/dashboard");
    } catch (e) {
      console.error("Login submission error:", e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Sign In</h2>
        <p className="text-sm text-slate-500">Access your workspace control center</p>
      </div>

      {loginError && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-medium border border-red-200 dark:border-red-800/30">
          {(loginError as Error).message || "Invalid credentials. Please try again."}
        </div>
      )}

      <div className="space-y-3">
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
      </div>

      <button
        type="submit"
        disabled={isLoggingIn}
        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-md transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
      >
        {isLoggingIn ? (
          <>
            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
            <span>Signing In...</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>

      <div className="text-center text-xs text-slate-500">
        Don't have an account?{" "}
        <button
          type="button"
          onClick={() => navigate("/register")}
          className="text-indigo-500 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
        >
          Register
        </button>
      </div>
    </form>
  );
};
