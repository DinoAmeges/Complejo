import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const storeKeys = {
  all: ["stores"] as const,
  lists: () => [...storeKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...storeKeys.lists(), filters] as const,
  details: () => [...storeKeys.all, "detail"] as const,
  detail: (id: string) => [...storeKeys.details(), id] as const,
  inventory: (id: string) => [...storeKeys.detail(id), "inventory"] as const,
  employees: (id: string) => [...storeKeys.detail(id), "employees"] as const,
  stats: (id: string) => [...storeKeys.detail(id), "stats"] as const,
};

export function useStores() {
  const queryClient = useQueryClient();

  const useGetStores = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: storeKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/stores", { params: filters });
        return data;
      },
    });

  const useGetStoreById = (id: string) =>
    useQuery({
      queryKey: storeKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/stores/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateStore = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/stores", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateStore = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/stores/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: storeKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteStore = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/stores/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
        queryClient.removeQueries({ queryKey: storeKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetStoreInventory = (id: string) =>
    useQuery({
      queryKey: storeKeys.inventory(id),
      queryFn: async () => {
        const { data } = await api.get(`/stores/${id}/inventory`);
        return data;
      },
      enabled: !!id,
    });

  const useUpdateStoreInventory = () =>
    useMutation({
      mutationFn: async ({
        storeId,
        productId,
        quantity,
      }: {
        storeId: string;
        productId: string;
        quantity: number;
      }) => {
        const { data } = await api.put(
          `/stores/${storeId}/inventory/${productId}`,
          { quantity }
        );
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: storeKeys.inventory(variables.storeId),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetStoreEmployees = (id: string) =>
    useQuery({
      queryKey: storeKeys.employees(id),
      queryFn: async () => {
        const { data } = await api.get(`/stores/${id}/employees`);
        return data;
      },
      enabled: !!id,
    });

  const useGetStoreStats = (id: string) =>
    useQuery({
      queryKey: storeKeys.stats(id),
      queryFn: async () => {
        const { data } = await api.get(`/stores/${id}/stats`);
        return data;
      },
      enabled: !!id,
    });

  const useUpdateStoreStatus = () =>
    useMutation({
      mutationFn: async ({
        id,
        status,
      }: {
        id: string;
        status: "open" | "closed" | "maintenance";
      }) => {
        const { data } = await api.patch(`/stores/${id}/status`, { status });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: storeKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: storeKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetStores,
    useGetStoreById,
    useCreateStore,
    useUpdateStore,
    useDeleteStore,
    useGetStoreInventory,
    useUpdateStoreInventory,
    useGetStoreEmployees,
    useGetStoreStats,
    useUpdateStoreStatus,
  };
}
