import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api.service";

export const usePlans = () => {
  const plansQuery = useQuery({
    queryKey: ["plans"],
    queryFn: () => api.get("plans"),
  });

  const currentPlanQuery = useQuery({
    queryKey: ["plans", "current"],
    queryFn: () => api.get("plans/current"),
  });

  return {
    plans: plansQuery.data || [],
    isLoadingPlans: plansQuery.isLoading,
    plansError: plansQuery.error,
    refetchPlans: plansQuery.refetch,

    currentPlan: currentPlanQuery.data,
    isLoadingCurrentPlan: currentPlanQuery.isLoading,
    currentPlanError: currentPlanQuery.error,
    refetchCurrentPlan: currentPlanQuery.refetch,
  };
};
