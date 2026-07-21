import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const supportKeys = {
  all: ["support"] as const,
  tickets: () => [...supportKeys.all, "tickets"] as const,
  ticketList: (filters: Record<string, unknown>) =>
    [...supportKeys.tickets(), filters] as const,
  ticketDetail: (id: string) =>
    [...supportKeys.tickets(), "detail", id] as const,
  ticketMessages: (id: string) =>
    [...supportKeys.tickets(), "messages", id] as const,
  faq: () => [...supportKeys.all, "faq"] as const,
  stats: () => [...supportKeys.all, "stats"] as const,
};

export function useSupport() {
  const queryClient = useQueryClient();

  const useGetTickets = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: supportKeys.ticketList(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/support/tickets", {
          params: filters,
        });
        return data;
      },
    });

  const useGetTicketById = (id: string) =>
    useQuery({
      queryKey: supportKeys.ticketDetail(id),
      queryFn: async () => {
        const { data } = await api.get(`/support/tickets/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateTicket = () =>
    useMutation({
      mutationFn: async (payload: {
        subject: string;
        description: string;
        category: string;
        priority: "low" | "medium" | "high" | "urgent";
        attachments?: File[];
      }) => {
        const formData = new FormData();
        formData.append("subject", payload.subject);
        formData.append("description", payload.description);
        formData.append("category", payload.category);
        formData.append("priority", payload.priority);
        if (payload.attachments) {
          payload.attachments.forEach((file) => {
            formData.append("attachments", file);
          });
        }
        const { data } = await api.post("/support/tickets", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateTicket = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: { id: string } & Record<string, unknown>) => {
        const { data } = await api.put(`/support/tickets/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
        queryClient.invalidateQueries({
          queryKey: supportKeys.ticketDetail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteTicket = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/support/tickets/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
        queryClient.removeQueries({
          queryKey: supportKeys.ticketDetail(id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateTicketStatus = () =>
    useMutation({
      mutationFn: async ({
        id,
        status,
      }: {
        id: string;
        status: "open" | "in_progress" | "resolved" | "closed";
      }) => {
        const { data } = await api.patch(`/support/tickets/${id}/status`, {
          status,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
        queryClient.invalidateQueries({
          queryKey: supportKeys.ticketDetail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetTicketMessages = (ticketId: string) =>
    useQuery({
      queryKey: supportKeys.ticketMessages(ticketId),
      queryFn: async () => {
        const { data } = await api.get(`/support/tickets/${ticketId}/messages`);
        return data;
      },
      enabled: !!ticketId,
    });

  const useSendMessage = () =>
    useMutation({
      mutationFn: async ({
        ticketId,
        message,
        attachments,
      }: {
        ticketId: string;
        message: string;
        attachments?: File[];
      }) => {
        const formData = new FormData();
        formData.append("message", message);
        if (attachments) {
          attachments.forEach((file) => {
            formData.append("attachments", file);
          });
        }
        const { data } = await api.post(
          `/support/tickets/${ticketId}/messages`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: supportKeys.ticketMessages(variables.ticketId),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useAssignTicket = () =>
    useMutation({
      mutationFn: async ({
        id,
        assigneeId,
      }: {
        id: string;
        assigneeId: string;
      }) => {
        const { data } = await api.patch(`/support/tickets/${id}/assign`, {
          assigneeId,
        });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: supportKeys.tickets() });
        queryClient.invalidateQueries({
          queryKey: supportKeys.ticketDetail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetFAQ = () =>
    useQuery({
      queryKey: supportKeys.faq(),
      queryFn: async () => {
        const { data } = await api.get("/support/faq");
        return data;
      },
    });

  const useGetStats = () =>
    useQuery({
      queryKey: supportKeys.stats(),
      queryFn: async () => {
        const { data } = await api.get("/support/stats");
        return data;
      },
    });

  return {
    useGetTickets,
    useGetTicketById,
    useCreateTicket,
    useUpdateTicket,
    useDeleteTicket,
    useUpdateTicketStatus,
    useGetTicketMessages,
    useSendMessage,
    useAssignTicket,
    useGetFAQ,
    useGetStats,
  };
}
