import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...notificationKeys.lists(), filters] as const,
  unread: () => [...notificationKeys.all, "unread"] as const,
  preferences: () => [...notificationKeys.all, "preferences"] as const,
  templates: () => [...notificationKeys.all, "templates"] as const,
  template: (id: string) => [...notificationKeys.templates(), id] as const,
};

export function useNotifications() {
  const queryClient = useQueryClient();

  const useGetNotifications = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: notificationKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/notifications", { params: filters });
        return data;
      },
    });

  const useGetUnreadCount = () =>
    useQuery({
      queryKey: notificationKeys.unread(),
      queryFn: async () => {
        const { data } = await api.get("/notifications/unread-count");
        return data;
      },
      refetchInterval: 30000,
    });

  const useMarkAsRead = () =>
    useMutation({
      mutationFn: async (id: string) => {
        const { data } = await api.patch(`/notifications/${id}/read`);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
        queryClient.invalidateQueries({ queryKey: notificationKeys.unread() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useMarkAllAsRead = () =>
    useMutation({
      mutationFn: async () => {
        const { data } = await api.patch("/notifications/read-all");
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
        queryClient.invalidateQueries({ queryKey: notificationKeys.unread() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteNotification = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/notifications/${id}`);
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
        queryClient.invalidateQueries({ queryKey: notificationKeys.unread() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useClearAll = () =>
    useMutation({
      mutationFn: async () => {
        await api.delete("/notifications/clear-all");
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
        queryClient.invalidateQueries({ queryKey: notificationKeys.unread() });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetPreferences = () =>
    useQuery({
      queryKey: notificationKeys.preferences(),
      queryFn: async () => {
        const { data } = await api.get("/notifications/preferences");
        return data;
      },
    });

  const useUpdatePreferences = () =>
    useMutation({
      mutationFn: async (payload: {
        email?: boolean;
        push?: boolean;
        sms?: boolean;
        categories?: Record<string, boolean>;
      }) => {
        const { data } = await api.put("/notifications/preferences", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: notificationKeys.preferences(),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useGetTemplates = () =>
    useQuery({
      queryKey: notificationKeys.templates(),
      queryFn: async () => {
        const { data } = await api.get("/notifications/templates");
        return data;
      },
    });

  const useGetTemplateById = (id: string) =>
    useQuery({
      queryKey: notificationKeys.template(id),
      queryFn: async () => {
        const { data } = await api.get(`/notifications/templates/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateTemplate = () =>
    useMutation({
      mutationFn: async (payload: {
        name: string;
        subject: string;
        body: string;
        type: "email" | "push" | "sms";
      }) => {
        const { data } = await api.post("/notifications/templates", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: notificationKeys.templates(),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useUpdateTemplate = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: {
        id: string;
        name?: string;
        subject?: string;
        body?: string;
      }) => {
        const { data } = await api.put(
          `/notifications/templates/${id}`,
          payload
        );
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: notificationKeys.templates(),
        });
        queryClient.invalidateQueries({
          queryKey: notificationKeys.template(variables.id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useDeleteTemplate = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/notifications/templates/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({
          queryKey: notificationKeys.templates(),
        });
        queryClient.removeQueries({
          queryKey: notificationKeys.template(id),
        });
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  const useSendTestNotification = () =>
    useMutation({
      mutationFn: async (payload: {
        templateId: string;
        recipientId: string;
      }) => {
        const { data } = await api.post(
          "/notifications/send-test",
          payload
        );
        return data;
      },
      onError: (error) => {
        console.error("Operation error:", getApiError(error));
      },
    });

  return {
    useGetNotifications,
    useGetUnreadCount,
    useMarkAsRead,
    useMarkAllAsRead,
    useDeleteNotification,
    useClearAll,
    useGetPreferences,
    useUpdatePreferences,
    useGetTemplates,
    useGetTemplateById,
    useCreateTemplate,
    useUpdateTemplate,
    useDeleteTemplate,
    useSendTestNotification,
  };
}
