import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const providerKeys = {
  all: ["providers"] as const,
  lists: () => [...providerKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...providerKeys.lists(), filters] as const,
  details: () => [...providerKeys.all, "detail"] as const,
  detail: (id: string) => [...providerKeys.details(), id] as const,
  products: (id: string) => [...providerKeys.detail(id), "products"] as const,
  orders: (id: string) => [...providerKeys.detail(id), "orders"] as const,
};

export function useProviders() {
  const queryClient = useQueryClient();

  const useGetProviders = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: providerKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/providers", { params: filters });
        return data;
      },
    });

  const useGetProviderById = (id: string) =>
    useQuery({
      queryKey: providerKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/providers/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateProvider = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/providers", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: providerKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateProvider = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/providers/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: providerKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: providerKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteProvider = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/providers/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: providerKeys.lists() });
        queryClient.removeQueries({ queryKey: providerKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetProviderProducts = (id: string) =>
    useQuery({
      queryKey: providerKeys.products(id),
      queryFn: async () => {
        const { data } = await api.get(`/providers/${id}/products`);
        return data;
      },
      enabled: !!id,
    });

  const useGetProviderOrders = (id: string) =>
    useQuery({
      queryKey: providerKeys.orders(id),
      queryFn: async () => {
        const { data } = await api.get(`/providers/${id}/orders`);
        return data;
      },
      enabled: !!id,
    });

  const useUpdateProviderStatus = () =>
    useMutation({
      mutationFn: async ({
        id,
        status,
      }: {
        id: string;
        status: "active" | "inactive" | "suspended";
      }) => {
        const { data } = await api.patch(`/providers/${id}/status`, {
          status,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: providerKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: providerKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useRateProvider = () =>
    useMutation({
      mutationFn: async ({
        id,
        rating,
        comment,
      }: {
        id: string;
        rating: number;
        comment?: string;
      }) => {
        const { data } = await api.post(`/providers/${id}/rate`, {
          rating,
          comment,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: providerKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetProviders,
    useGetProviderById,
    useCreateProvider,
    useUpdateProvider,
    useDeleteProvider,
    useGetProviderProducts,
    useGetProviderOrders,
    useUpdateProviderStatus,
    useRateProvider,
  };
}
