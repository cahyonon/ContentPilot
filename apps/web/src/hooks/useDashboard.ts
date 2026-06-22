import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api.service";

export const useDashboard = () => {
  const summaryQuery = useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: () => api.get("dashboard/summary"),
    refetchInterval: 30000, // Autorefresh every 30 seconds
  });

  const calendarQuery = useQuery({
    queryKey: ["dashboard", "calendar"],
    queryFn: () => api.get("dashboard/calendar"),
  });

  const upcomingQuery = useQuery({
    queryKey: ["dashboard", "upcoming"],
    queryFn: () => api.get("dashboard/upcoming"),
    refetchInterval: 30000,
  });

  const healthQuery = useQuery({
    queryKey: ["dashboard", "provider-health"],
    queryFn: () => api.get("dashboard/provider-health"),
    refetchInterval: 60000, // Refresh provider health every minute
  });

  return {
    summary: summaryQuery.data,
    isLoadingSummary: summaryQuery.isLoading,
    summaryError: summaryQuery.error,
    refetchSummary: summaryQuery.refetch,

    calendar: calendarQuery.data || [],
    isLoadingCalendar: calendarQuery.isLoading,
    calendarError: calendarQuery.error,
    refetchCalendar: calendarQuery.refetch,

    upcoming: upcomingQuery.data || [],
    isLoadingUpcoming: upcomingQuery.isLoading,
    upcomingError: upcomingQuery.error,
    refetchUpcoming: upcomingQuery.refetch,

    health: healthQuery.data,
    isLoadingHealth: healthQuery.isLoading,
    refetchHealth: healthQuery.refetch,
  };
};
