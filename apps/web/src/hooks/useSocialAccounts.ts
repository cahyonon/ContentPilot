import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api.service";

export interface SocialAccount {
  id: string;
  platform: string;
  providerUserId: string;
  providerUsername: string;
  displayName?: string;
  avatarUrl?: string;
  status: string;
  lastSyncAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const useSocialAccounts = () => {
  const queryClient = useQueryClient();

  const accountsQuery = useQuery<SocialAccount[]>({
    queryKey: ["social", "accounts"],
    queryFn: () => api.get("social/accounts"),
  });

  const healthQuery = useQuery({
    queryKey: ["social", "health"],
    queryFn: () => api.get("social/providers/health"),
    refetchInterval: 60000,
  });

  const connectMutation = useMutation({
    mutationFn: (platform: string) => api.post("social/connect", { platform }),
  });

  const callbackMutation = useMutation({
    mutationFn: (data: { platform: string; code: string; state: string }) =>
      api.post("social/callback", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social", "accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "provider-health"] });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (accountId: string) => api.post("social/disconnect", { accountId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social", "accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "provider-health"] });
    },
  });

  return {
    accounts: accountsQuery.data || [],
    isLoadingAccounts: accountsQuery.isLoading,
    accountsError: accountsQuery.error,
    refetchAccounts: accountsQuery.refetch,

    health: healthQuery.data || {},
    isLoadingHealth: healthQuery.isLoading,

    connect: connectMutation.mutateAsync,
    isConnecting: connectMutation.isPending,

    callback: callbackMutation.mutateAsync,
    isCallbackPending: callbackMutation.isPending,

    disconnect: disconnectMutation.mutateAsync,
    isDisconnecting: disconnectMutation.isPending,
  };
};
