import { create } from "zustand";

interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  country: string;
  timezone: string;
  language: string;
  currency: string;
  planId: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  updateUser: (user: Partial<User>) => void;
  clearAuth: () => void;
  setAccessToken: (token: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Load initial state from localStorage if available
  const storedUser = localStorage.getItem("cp_user");
  const storedAccessToken = localStorage.getItem("cp_access_token");
  const storedRefreshToken = localStorage.getItem("cp_refresh_token");

  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    accessToken: storedAccessToken || null,
    refreshToken: storedRefreshToken || null,
    isAuthenticated: !!storedAccessToken,

    setAuth: (user, accessToken, refreshToken) => {
      localStorage.setItem("cp_user", JSON.stringify(user));
      localStorage.setItem("cp_access_token", accessToken);
      localStorage.setItem("cp_refresh_token", refreshToken);
      set({ user, accessToken, refreshToken, isAuthenticated: true });
    },

    updateUser: (updatedFields) => {
      set((state) => {
        if (!state.user) return state;
        const updatedUser = { ...state.user, ...updatedFields };
        localStorage.setItem("cp_user", JSON.stringify(updatedUser));
        return { user: updatedUser };
      });
    },

    clearAuth: () => {
      localStorage.removeItem("cp_user");
      localStorage.removeItem("cp_access_token");
      localStorage.removeItem("cp_refresh_token");
      set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
    },

    setAccessToken: (accessToken) => {
      localStorage.setItem("cp_access_token", accessToken);
      set({ accessToken, isAuthenticated: true });
    },

    setTokens: (accessToken, refreshToken) => {
      localStorage.setItem("cp_access_token", accessToken);
      localStorage.setItem("cp_refresh_token", refreshToken);
      set({ accessToken, refreshToken, isAuthenticated: true });
    },
  };
});
