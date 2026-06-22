import { useMutation } from "@tanstack/react-query";
import { api } from "../services/api.service";
import { useAuthStore } from "../stores/auth.store";
import type { LoginFormData, RegisterFormData } from "../schemas/auth.schema";

export const useAuth = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginFormData) => {
      return api.post("auth/login", credentials);
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (fields: Omit<RegisterFormData, "confirmPassword">) => {
      return api.post("auth/register", fields);
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return api.post("auth/logout");
    },
    onSuccess: () => {
      clearAuth();
    },
    onError: () => {
      // In case logout API fails, still clear auth locally
      clearAuth();
    }
  });

  return {
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
  };
};
