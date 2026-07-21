import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (filters: Record<string, unknown>) =>
    [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  roles: () => [...userKeys.all, "roles"] as const,
  permissions: () => [...userKeys.all, "permissions"] as const,
};

export function useUsers() {
  const queryClient = useQueryClient();

  const useGetUsers = (filters?: Record<string, unknown>) =>
    useQuery({
      queryKey: userKeys.list(filters ?? {}),
      queryFn: async () => {
        const { data } = await api.get("/users", { params: filters });
        return data;
      },
    });

  const useGetUserById = (id: string) =>
    useQuery({
      queryKey: userKeys.detail(id),
      queryFn: async () => {
        const { data } = await api.get(`/users/${id}`);
        return data;
      },
      enabled: !!id,
    });

  const useCreateUser = () =>
    useMutation({
      mutationFn: async (payload: {
        name: string;
        email: string;
        password: string;
        role: string;
        storeId?: string;
      }) => {
        const { data } = await api.post("/users", payload);
        return data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      },
      onError: (error) => {
        console.error("Create user error:", getApiError(error));
      },
    });

  const useUpdateUser = () =>
    useMutation({
      mutationFn: async ({
        id,
        ...payload
      }: {
        id: string;
        firstName?: string;
        lastName?: string;
        email?: string;
        role?: string;
        phone?: string;
      }) => {
        const { data } = await api.put(`/users/${id}`, payload);
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: userKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Update user error:", getApiError(error));
      },
    });

  const useDeleteUser = () =>
    useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/users/${id}`);
      },
      onSuccess: (_data, id) => {
        queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        queryClient.removeQueries({ queryKey: userKeys.detail(id) });
      },
      onError: (error) => {
        console.error("Delete user error:", getApiError(error));
      },
    });

  const useUpdateUserStatus = () =>
    useMutation({
      mutationFn: async ({
        id,
        status,
      }: {
        id: string;
        status: "active" | "inactive" | "suspended";
      }) => {
        const { data } = await api.patch(`/users/${id}/status`, { status });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: userKeys.detail(variables.id),
        });
      },
      onError: (error) => {
        console.error("Update user status error:", getApiError(error));
      },
    });

  const useResetUserPassword = () =>
    useMutation({
      mutationFn: async (id: string) => {
        const { data } = await api.post(`/users/${id}/reset-password`);
        return data;
      },
      onError: (error) => {
        console.error("Reset user password error:", getApiError(error));
      },
    });

  const useGetRoles = () =>
    useQuery({
      queryKey: userKeys.roles(),
      queryFn: async () => {
        const { data } = await api.get("/users/roles");
        return data;
      },
    });

  const useGetPermissions = () =>
    useQuery({
      queryKey: userKeys.permissions(),
      queryFn: async () => {
        const { data } = await api.get("/users/permissions");
        return data;
      },
    });

  const useAssignRole = () =>
    useMutation({
      mutationFn: async ({
        userId,
        roleId,
      }: {
        userId: string;
        roleId: string;
      }) => {
        const { data } = await api.post(`/users/${userId}/roles`, { roleId });
        return data;
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: userKeys.detail(variables.userId),
        });
      },
      onError: (error) => {
        console.error("Assign role error:", getApiError(error));
      },
    });

  const useRemoveRole = () =>
    useMutation({
      mutationFn: async ({
        userId,
        roleId,
      }: {
        userId: string;
        roleId: string;
      }) => {
        await api.delete(`/users/${userId}/roles/${roleId}`);
      },
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: userKeys.detail(variables.userId),
        });
      },
      onError: (error) => {
        console.error("Remove role error:", getApiError(error));
      },
    });

  const useGetUserActivity = (id: string) =>
    useQuery({
      queryKey: [...userKeys.detail(id), "activity"],
      queryFn: async () => {
        const { data } = await api.get(`/users/${id}/activity`);
        return data;
      },
      enabled: !!id,
    });

  return {
    useGetUsers,
    useGetUserById,
    useCreateUser,
    useUpdateUser,
    useDeleteUser,
    useUpdateUserStatus,
    useResetUserPassword,
    useGetRoles,
    useGetPermissions,
    useAssignRole,
    useRemoveRole,
    useGetUserActivity,
  };
}
