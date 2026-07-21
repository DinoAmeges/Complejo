import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  overview: () => [...dashboardKeys.all, "overview"] as const,
  sales: (filters: Record<string, unknown>) =>
    [...dashboardKeys.all, "sales", filters] as const,
  revenue: (filters: Record<string, unknown>) =>
    [...dashboardKeys.all, "revenue", filters] as const,
  orders: (filters: Record<string, unknown>) =>
    [...dashboardKeys.all, "orders", filters] as const,
  products: (filters: Record<string, unknown>) =>
    [...dashboardKeys.all, "products", filters] as const,
  customers: (filters: Record<string, unknown>) =>
    [...dashboardKeys.all, "customers", filters] as const,
  widgets: () => [...dashboardKeys.all, "widgets"] as const,
  widget: (id: string) => [...dashboardKeys.widgets(), id] as const,
};

export function useDashboard() {
  const queryClient = useQueryClient();

  const useGetOverview = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: [...dashboardKeys.overview(), filters],
      queryFn: async () => {
        const { data } = await api.get("/dashboard/overview", {
          params: filters,
        });
        return data;
      },
    });

  const useGetSalesData = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: dashboardKeys.sales(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/dashboard/sales", {
          params: filters,
        });
        return data;
      },
    });

  const useGetRevenueData = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: dashboardKeys.revenue(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/dashboard/revenue", {
          params: filters,
        });
        return data;
      },
    });

  const useGetOrdersData = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: dashboardKeys.orders(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/dashboard/orders", {
          params: filters,
        });
        return data;
      },
    });

  const useGetProductsData = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: dashboardKeys.products(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/dashboard/products", {
          params: filters,
        });
        return data;
      },
    });

  const useGetCustomersData = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: dashboardKeys.customers(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/dashboard/customers", {
          params: filters,
        });
        return data;
      },
    });

  const useGetWidgets = () =>
    useQuery({
      queryKey: dashboardKeys.widgets(),
      queryFn: async () => {
        const { data } = await api.get("/dashboard/widgets");
        return data;
      },
    });

  const useGetWidgetById = (id: string) =>
    useQuery({
      queryKey: dashboardKeys.widget(id),
      queryFn: async () => {
        const { data } = await api.get(`/dashboard/widgets/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateWidget = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/dashboard/widgets", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: dashboardKeys.widgets() });
      },
      onError: (error) => {
        console.error("Create widget error:", getApiError(error));
      },
    });

  const useUpdateWidget = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/dashboard/widgets/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: dashboardKeys.widgets() });
        queryClient.invalidateQueries({
          queryKey: dashboardKeys.widget(variables.id),
        });
      },
      onError: (error) => {
        console.error("Update widget error:", getApiError(error));
      },
    });

  const useDeleteWidget = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/dashboard/widgets/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: dashboardKeys.widgets() });
        queryClient.removeQueries({ queryKey: dashboardKeys.widget(id) });
      },
      onError: (error) => {
        console.error("Delete widget error:", getApiError(error));
      },
    });

  const useReorderWidgets = () =>
    useMutation({
      mutationFn: async (payload: { widgetIds: string[] }) => {
        const { data } = await api.put("/dashboard/widgets/reorder", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: dashboardKeys.widgets() });
      },
      onError: (error) => {
        console.error("Reorder widgets error:", getApiError(error));
      },
    });

  return {
    useGetOverview,
    useGetSalesData,
    useGetRevenueData,
    useGetOrdersData,
    useGetProductsData,
    useGetCustomersData,
    useGetWidgets,
    useGetWidgetById,
    useCreateWidget,
    useUpdateWidget,
    useDeleteWidget,
    useReorderWidgets,
  };
}
