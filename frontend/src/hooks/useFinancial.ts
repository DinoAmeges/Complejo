import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const financialKeys = {
  all: ["financial"] as const,
  transactions: () => [...financialKeys.all, "transactions"] as const,
  transactionList: (filters: Record<string, unknown>) =>
    [...financialKeys.transactions(), filters] as const,
  transactionDetail: (id: string) =>
    [...financialKeys.transactions(), "detail", id] as const,
  reports: () => [...financialKeys.all, "reports"] as const,
  report: (type: string, filters: Record<string, unknown>) =>
    [...financialKeys.reports(), type, filters] as const,
  balances: () => [...financialKeys.all, "balances"] as const,
  categories: () => [...financialKeys.all, "categories"] as const,
};

export function useFinancial() {
  const queryClient = useQueryClient();

  const useGetTransactions = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: financialKeys.transactionList(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/financial/transactions", {
          params: filters,
        });
        return data;
      },
    });

  const useGetTransactionById = (id: string) =>
    useQuery({
      queryKey: financialKeys.transactionDetail(id),
      queryFn: async () => {
        const { data } = await api.get(`/financial/transactions/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateTransaction = () =>
    useMutation({
      mutationFn: async (payload: Record<string, unknown>) => {
        const { data } = await api.post("/financial/transactions", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: financialKeys.transactions(),
        });
        queryClient.invalidateQueries({ queryKey: financialKeys.balances() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateTransaction = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(
          `/financial/transactions/${id}`,
          payload
        );
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: financialKeys.transactions(),
        });
        queryClient.invalidateQueries({
          queryKey: financialKeys.transactionDetail(variables.id),
        });
        queryClient.invalidateQueries({ queryKey: financialKeys.balances() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteTransaction = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/financial/transactions/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({
          queryKey: financialKeys.transactions(),
        });
        queryClient.removeQueries({
          queryKey: financialKeys.transactionDetail(id),
        });
        queryClient.invalidateQueries({ queryKey: financialKeys.balances() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetReport = (
    type: string,
    filters?: Record<string, unknown>
  ) =>
    useQuery({
      queryKey: financialKeys.report(type, filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get(`/financial/reports/${type}`, {
          params: filters,
        });
        return data;
      },
      enabled: !!type,
    });

  const useGetBalances = () =>
    useQuery({
      queryKey: financialKeys.balances(),
      queryFn: async () => {
        const { data } = await api.get("/financial/balances");
        return data;
      },
    });

  const useGetCategories = () =>
    useQuery({
      queryKey: financialKeys.categories(),
      queryFn: async () => {
        const { data } = await api.get("/financial/categories");
        return data;
      },
    });

  const useCreateCategory = () =>
    useMutation({
      mutationFn: async (payload: { name: string; type: string }) => {
        const { data } = await api.post("/financial/categories", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: financialKeys.categories() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useTransferBetweenAccounts = () =>
    useMutation({
      mutationFn: async (payload: {
        fromAccountId: string;
        toAccountId: string;
        amount: number;
        description?: string;
      }) => {
        const { data } = await api.post("/financial/transfer", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: financialKeys.transactions(),
        });
        queryClient.invalidateQueries({ queryKey: financialKeys.balances() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetTransactions,
    useGetTransactionById,
    useCreateTransaction,
    useUpdateTransaction,
    useDeleteTransaction,
    useGetReport,
    useGetBalances,
    useGetCategories,
    useCreateCategory,
    useTransferBetweenAccounts,
  };
}
