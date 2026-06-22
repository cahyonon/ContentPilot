import { useAuthStore } from "../stores/auth.store";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

interface RequestOptions extends RequestInit {
  json?: any;
}

class ApiClient {
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  private subscribeTokenRefresh(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb);
  }

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  async request(path: string, options: RequestOptions = {}): Promise<any> {
    const url = `${API_BASE_URL}/${path.replace(/^\//, "")}`;
    const store = useAuthStore.getState();
    
    // Set headers
    const headers = new Headers(options.headers || {});
    if (store.accessToken) {
      headers.set("Authorization", `Bearer ${store.accessToken}`);
    }
    if (options.json && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
      options.body = JSON.stringify(options.json);
    }
    options.headers = headers;

    try {
      const response = await fetch(url, options);
      
      if (response.status === 401 && store.refreshToken && !path.includes("/auth/refresh")) {
        // Trigger token refresh logic
        const newAccessToken = await this.handleTokenRefresh();
        if (newAccessToken) {
          // Retry the request with the new token
          const retryHeaders = new Headers(options.headers);
          retryHeaders.set("Authorization", `Bearer ${newAccessToken}`);
          options.headers = retryHeaders;
          const retryResponse = await fetch(url, options);
          return this.parseResponse(retryResponse);
        }
      }

      return this.parseResponse(response);
    } catch (error) {
      console.error("API network request error:", error);
      throw error;
    }
  }

  private async parseResponse(response: Response) {
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText || "Unknown network error" };
      }
      throw new Error(errorData.message || `API Error: ${response.status}`);
    }
    
    // Check if empty response (e.g. 204 or no content)
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }
    return response.text();
  }

  private async handleTokenRefresh(): Promise<string | null> {
    if (this.isRefreshing) {
      return new Promise((resolve) => {
        this.subscribeTokenRefresh((token) => resolve(token));
      });
    }

    this.isRefreshing = true;
    const store = useAuthStore.getState();

    try {
      const refreshUrl = `${API_BASE_URL}/auth/refresh`;
      const response = await fetch(refreshUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: store.refreshToken }),
      });

      if (!response.ok) {
        throw new Error("Refresh token has expired");
      }

      const data = await response.json();
      const newAccessToken = data.accessToken;
      const newRefreshToken = data.refreshToken;
      
      store.setTokens(newAccessToken, newRefreshToken);
      this.onRefreshed(newAccessToken);
      this.isRefreshing = false;
      return newAccessToken;
    } catch (e) {
      this.isRefreshing = false;
      this.refreshSubscribers = [];
      store.clearAuth();
      window.location.href = "/login";
      return null;
    }
  }

  get(path: string, options?: RequestOptions) {
    return this.request(path, { ...options, method: "GET" });
  }

  post(path: string, json?: any, options?: RequestOptions) {
    return this.request(path, { ...options, method: "POST", json });
  }

  patch(path: string, json?: any, options?: RequestOptions) {
    return this.request(path, { ...options, method: "PATCH", json });
  }

  delete(path: string, options?: RequestOptions) {
    return this.request(path, { ...options, method: "DELETE" });
  }
}

export const api = new ApiClient();
