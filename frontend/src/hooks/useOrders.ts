import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...orderKeys.lists(), filters] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  status: (id: string) => [...orderKeys.detail(id), "status"] as const,
  history: (id: string) => [...orderKeys.detail(id), "history"] as const,
};

export function useOrders() {
  const queryClient = useQueryClient();

  const useGetOrders = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: orderKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/orders", { params: filters });
        return data;
      },
    });

  const useGetOrderById = (id: string) =>
    useQuery({
      queryKey: orderKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/orders/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateOrder = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/orders", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateOrder = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/orders/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteOrder = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/orders/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
        queryClient.removeQueries({ queryKey: orderKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateOrderStatus = () =>
    useMutation({
      mutationFn: async ({
        id,
        status,
        note,
      }: {
        id: string;
        status: string;
        note?: string;
      }) => {
        const { data } = await api.patch(`/orders/${id}/status`, {
          status,
          note,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(variables.id),
        });
        queryClient.invalidateQueries({
          queryKey: orderKeys.status(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetOrderHistory = (id: string) =>
    useQuery({
      queryKey: orderKeys.history(id),
      queryFn: async () => {
        const { data } = await api.get(`/orders/${id}/history`);
        return data;
      },
      enabled: !!id,
    });

  const useCancelOrder = () =>
    useMutation({
      mutationFn: async ({
        id,
        reason,
      }: {
        id: string;
        reason: string;
      }) => {
        const { data } = await api.post(`/orders/${id}/cancel`, { reason });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useRefundOrder = () =>
    useMutation({
      mutationFn: async ({
        id,
        amount,
        reason,
      }: {
        id: string;
        amount: number;
        reason: string;
      }) => {
        const { data } = await api.post(`/orders/${id}/refund`, {
          amount,
          reason,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useAddOrderNote = () =>
    useMutation({
      mutationFn: async ({
        id,
        note,
      }: {
        id: string;
        note: string;
      }) => {
        const { data } = await api.post(`/orders/${id}/notes`, { note });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetOrders,
    useGetOrderById,
    useCreateOrder,
    useUpdateOrder,
    useDeleteOrder,
    useUpdateOrderStatus,
    useGetOrderHistory,
    useCancelOrder,
    useRefundOrder,
    useAddOrderNote,
  };
}
