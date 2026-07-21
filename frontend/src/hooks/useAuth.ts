import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { getApiError } from "@/lib/errors";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export function useAuth() {
  const queryClient = useQueryClient();

  const useCurrentUser = () =>
    useQuery({
      queryKey: authKeys.me(),
      queryFn: async () => {
        const { data } = await api.get("/auth/profile");
        return data;
      },
    });

  const useLogin = () =>
    useMutation({
      mutationFn: async (credentials: { email: string; password: string }) => {
        const { data } = await api.post("/auth/login", credentials);
        return data;
      },
      onSuccess: (data) => {
        const token = data?.data?.accessToken || data?.accessToken;
        const user = data?.data?.user || data?.user;
        if (token) {
          localStorage.setItem("auth-token", token);
        }
        if (data?.data?.refreshToken || data?.refreshToken) {
          localStorage.setItem("refresh-token", data.data?.refreshToken || data.refreshToken);
        }
        if (user) {
          queryClient.setQueryData(authKeys.me(), user);
        }
      },
      onError: (error) => {
        console.error("Login error:", getApiError(error));
      },
    });

  const useRegister = () =>
    useMutation({
      mutationFn: async (payload: {
        firstName: string;
        lastName: string;
        username: string;
        email: string;
        phone?: string;
        password: string;
        confirmPassword: string;
      }) => {
        const { data } = await api.post("/auth/register", payload);
        return data;
      },
      onError: (error) => {
        console.error("Register error:", getApiError(error));
      },
    });

  const useLogout = () =>
    useMutation({
      mutationFn: async () => {
        await api.post("/auth/logout");
      },
      onSuccess: () => {
        localStorage.removeItem("auth-token");
        localStorage.removeItem("refresh-token");
        queryClient.clear();
      },
      onError: (error) => {
        console.error("Logout error:", getApiError(error));
      },
    });

  const useUpdateProfile = () =>
    useMutation({
      mutationFn: async (payload: { firstName?: string; lastName?: string; phone?: string; username?: string }) => {
        const { data } = await api.put("/auth/profile", payload);
        return data;
      },
      onSuccess: (data) => {
        queryClient.setQueryData(authKeys.me(), data);
      },
      onError: (error) => {
        console.error("Update profile error:", getApiError(error));
      },
    });

  const useChangePassword = () =>
    useMutation({
      mutationFn: async (payload: {
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
      }) => {
        const { data } = await api.put("/auth/change-password", payload);
        return data;
      },
      onError: (error) => {
        console.error("Change password error:", getApiError(error));
      },
    });

  const useForgotPassword = () =>
    useMutation({
      mutationFn: async (payload: { email: string }) => {
        const { data } = await api.post("/auth/forgot-password", payload);
        return data;
      },
      onError: (error) => {
        console.error("Forgot password error:", getApiError(error));
      },
    });

  const useResetPassword = () =>
    useMutation({
      mutationFn: async (payload: { token: string; password: string; confirmPassword: string }) => {
        const { data } = await api.post("/auth/reset-password", payload);
        return data;
      },
      onError: (error) => {
        console.error("Reset password error:", getApiError(error));
      },
    });

  return {
    useCurrentUser,
    useLogin,
    useRegister,
    useLogout,
    useUpdateProfile,
    useChangePassword,
    useForgotPassword,
    useResetPassword,
  };
}
