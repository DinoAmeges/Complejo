import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const analyticsKeys = {
  all: ["analytics"] as const,
  dashboard: () => [...analyticsKeys.all, "dashboard"] as const,
  sales: (filters: Record<string, unknown>) =>
    [...analyticsKeys.all, "sales", filters] as const,
  products: (filters: Record<string, unknown>) =>
    [...analyticsKeys.all, "products", filters] as const,
  customers: (filters: Record<string, unknown>) =>
    [...analyticsKeys.all, "customers", filters] as const,
  reports: () => [...analyticsKeys.all, "reports"] as const,
  report: (id: string) => [...analyticsKeys.reports(), id] as const,
  kpis: (filters: Record<string, unknown>) =>
    [...analyticsKeys.all, "kpis", filters] as const,
  trends: (filters: Record<string, unknown>) =>
    [...analyticsKeys.all, "trends", filters] as const,
};

export function useAnalytics() {
  const queryClient = useQueryClient();

  const useGetDashboard = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: [...analyticsKeys.dashboard(), filters],
      queryFn: async () => {
        const { data } = await api.get("/analytics/dashboard", {
          params: filters,
        });
        return data;
      },
    });

  const useGetSalesAnalytics = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: analyticsKeys.sales(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/analytics/sales", {
          params: filters,
        });
        return data;
      },
    });

  const useGetProductAnalytics = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: analyticsKeys.products(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/analytics/products", {
          params: filters,
        });
        return data;
      },
    });

  const useGetCustomerAnalytics = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: analyticsKeys.customers(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/analytics/customers", {
          params: filters,
        });
        return data;
      },
    });

  const useGetKPIs = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: analyticsKeys.kpis(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/analytics/kpis", {
          params: filters,
        });
        return data;
      },
    });

  const useGetTrends = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: analyticsKeys.trends(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/analytics/trends", {
          params: filters,
        });
        return data;
      },
    });

  const useGetReports = () =>
    useQuery({
      queryKey: analyticsKeys.reports(),
      queryFn: async () => {
        const { data } = await api.get("/analytics/reports");
        return data;
      },
    });

  const useGetReportById = (id: string) =>
    useQuery({
      queryKey: analyticsKeys.report(id),
      queryFn: async () => {
        const { data } = await api.get(`/analytics/reports/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateReport = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/analytics/reports", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: analyticsKeys.reports() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useExportReport = () =>
    useMutation({
      mutationFn: async (payload: {
        reportId: string;
        format: "csv" | "pdf" | "xlsx";
      }) => {
        const { data } = await api.post(
          `/analytics/reports/${payload.reportId}/export`,
          { format: payload.format },
          { responseType: "blob" }
        );
        return data;
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetRealtimeStats = () =>
    useQuery({
      queryKey: [...analyticsKeys.all, "realtime"],
      queryFn: async () => {
        const { data } = await api.get("/analytics/realtime");
        return data;
      },
      refetchInterval: 30000,
    });

  return {
    useGetDashboard,
    useGetSalesAnalytics,
    useGetProductAnalytics,
    useGetCustomerAnalytics,
    useGetKPIs,
    useGetTrends,
    useGetReports,
    useGetReportById,
    useCreateReport,
    useExportReport,
    useGetRealtimeStats,
  };
}
