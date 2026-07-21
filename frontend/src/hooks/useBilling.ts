import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const billingKeys = {
  all: ["billing"] as const,
  lists: () => [...billingKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...billingKeys.lists(), filters] as const,
  details: () => [...billingKeys.all, "detail"] as const,
  detail: (id: string) => [...billingKeys.details(), id] as const,
  summary: () => [...billingKeys.all, "summary"] as const,
  invoices: () => [...billingKeys.all, "invoices"] as const,
};

export function useBilling() {
  const queryClient = useQueryClient();

  const useGetBilling = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: billingKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/billing", { params: filters });
        return data;
      },
    });

  const useGetBillingById = (id: string) =>
    useQuery({
      queryKey: billingKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/billing/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateBilling = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/billing", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateBilling = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/billing/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: billingKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteBilling = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/billing/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: billingKeys.lists() });
        queryClient.removeQueries({ queryKey: billingKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetBillingSummary = () =>
    useQuery({
      queryKey: billingKeys.summary(),
      queryFn: async () => {
        const { data } = await api.get("/billing/summary");
        return data;
      },
    });

  const useGetInvoices = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: [...billingKeys.invoices(), filters],
      queryFn: async () => {
        const { data } = await api.get("/billing/invoices", {
          params: filters,
        });
        return data;
      },
    });

  const useGenerateInvoice = () =>
    useMutation({
      mutationFn: async (payload: { billingId: string }) => {
        const { data } = await api.post("/billing/invoices", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: billingKeys.invoices() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useSendInvoice = () =>
    useMutation({
      mutationFn: async (payload: { invoiceId: string; email: string }) => {
        const { data } = await api.post("/billing/invoices/send", payload);
        return data;
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetBilling,
    useGetBillingById,
    useCreateBilling,
    useUpdateBilling,
    useDeleteBilling,
    useGetBillingSummary,
    useGetInvoices,
    useGenerateInvoice,
    useSendInvoice,
  };
}
