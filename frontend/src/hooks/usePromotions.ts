import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const promotionKeys = {
  all: ["promotions"] as const,
  lists: () => [...promotionKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...promotionKeys.lists(), filters] as const,
  details: () => [...promotionKeys.all, "detail"] as const,
  detail: (id: string) => [...promotionKeys.details(), id] as const,
  active: () => [...promotionKeys.all, "active"] as const,
  validate: (code: string) => [...promotionKeys.all, "validate", code] as const,
};

export function usePromotions() {
  const queryClient = useQueryClient();

  const useGetPromotions = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: promotionKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/promotions", { params: filters });
        return data;
      },
    });

  const useGetPromotionById = (id: string) =>
    useQuery({
      queryKey: promotionKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/promotions/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreatePromotion = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/promotions", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdatePromotion = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/promotions/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: promotionKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeletePromotion = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/promotions/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
        queryClient.removeQueries({ queryKey: promotionKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetActivePromotions = () =>
    useQuery({
      queryKey: promotionKeys.active(),
      queryFn: async () => {
        const { data } = await api.get("/promotions/active");
        return data;
      },
    });

  const useValidatePromoCode = () =>
    useMutation({
      mutationFn: async (payload: {
        code: string;
        cartTotal?: number;
        items?: { productId: string; quantity: number }[];
      }) => {
        const { data } = await api.post("/promotions/validate", payload);
        return data;
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdatePromotionStatus = () =>
    useMutation({
      mutationFn: async ({
        id,
        status,
      }: {
        id: string;
        status: "active" | "inactive" | "scheduled" | "expired";
      }) => {
        const { data } = await api.patch(`/promotions/${id}/status`, {
          status,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: promotionKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetPromotionStats = (id: string) =>
    useQuery({
      queryKey: [...promotionKeys.detail(id), "stats"],
      queryFn: async () => {
        const { data } = await api.get(`/promotions/${id}/stats`);
        return data;
      },
      enabled: !!id,
    });

  const useDuplicatePromotion = () =>
    useMutation({
      mutationFn: async (id: string) => {
        const { data } = await api.post(`/promotions/${id}/duplicate`);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: promotionKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetPromotions,
    useGetPromotionById,
    useCreatePromotion,
    useUpdatePromotion,
    useDeletePromotion,
    useGetActivePromotions,
    useValidatePromoCode,
    useUpdatePromotionStatus,
    useGetPromotionStats,
    useDuplicatePromotion,
  };
}
