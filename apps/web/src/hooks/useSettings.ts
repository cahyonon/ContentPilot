import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api.service";
import { useAuthStore } from "../stores/auth.store";
import { SettingsFormData } from "../schemas/settings.schema";

export const useSettings = () => {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  const settingsQuery = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.get("users/me/settings"),
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (fields: SettingsFormData) => {
      return api.patch("users/me/settings", fields);
    },
    onSuccess: (data) => {
      // Invalidate current settings query cache
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      
      // Update local Zustand store to reflect settings changes (like language, country, timezone, currency)
      updateUser({
        fullName: data.fullName,
        country: data.country,
        timezone: data.timezone,
        language: data.language,
        currency: data.currency,
      });
    },
  });

  return {
    settings: settingsQuery.data,
    isLoadingSettings: settingsQuery.isLoading,
    settingsError: settingsQuery.error,
    refetchSettings: settingsQuery.refetch,

    updateSettings: updateSettingsMutation.mutateAsync,
    isUpdatingSettings: updateSettingsMutation.isPending,
    updateSettingsError: updateSettingsMutation.error,
  };
};
