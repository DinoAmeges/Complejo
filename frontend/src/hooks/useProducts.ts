import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  categories: () => [...productKeys.all, "categories"] as const,
  search: (query: string) => [...productKeys.all, "search", query] as const,
  stock: (id: string) => [...productKeys.detail(id), "stock"] as const,
};

export function useProducts() {
  const queryClient = useQueryClient();

  const useGetProducts = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: productKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/products", { params: filters });
        return data;
      },
    });

  const useGetProductById = (id: string) =>
    useQuery({
      queryKey: productKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/products/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateProduct = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/products", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateProduct = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/products/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: productKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteProduct = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/products/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
        queryClient.removeQueries({ queryKey: productKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useSearchProducts = (query: string) =>
    useQuery({
      queryKey: productKeys.search(query),
      queryFn: async () => {
        const { data } = await api.get("/products/search", {
          params: { q: query },
        });
        return data;
      },
      enabled: query.length > 1,
    });

  const useGetCategories = () =>
    useQuery({
      queryKey: productKeys.categories(),
      queryFn: async () => {
        const { data } = await api.get("/products/categories");
        return data;
      },
    });

  const useCreateCategory = () =>
    useMutation({
      mutationFn: async (payload: { name: string; description?: string }) => {
        const { data } = await api.post("/products/categories", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: productKeys.categories() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateStock = () =>
    useMutation({
      mutationFn: async ({
        id,
        quantity,
        type,
      }: {
        id: string;
        quantity: number;
        type: "increase" | "decrease" | "set";
      }) => {
        const { data } = await api.patch(`/products/${id}/stock`, {
          quantity,
          type,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: productKeys.detail(variables.id),
        });
        queryClient.invalidateQueries({
          queryKey: productKeys.stock(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetStock = (id: string) =>
    useQuery({
      queryKey: productKeys.stock(id),
      queryFn: async () => {
        const { data } = await api.get(`/products/${id}/stock`);
        return data;
      },
      enabled: !!id,
    });

  const useBulkUpdateProducts = () =>
    useMutation({
      mutationFn: async (payload: {
        productIds: string[];
        updates: Record<string, unknown>;
      }) => {
        const { data } = await api.patch("/products/bulk", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetProducts,
    useGetProductById,
    useCreateProduct,
    useUpdateProduct,
    useDeleteProduct,
    useSearchProducts,
    useGetCategories,
    useCreateCategory,
    useUpdateStock,
    useGetStock,
    useBulkUpdateProducts,
  };
}
