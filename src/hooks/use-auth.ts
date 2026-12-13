'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

export interface LoginPayload {
    email: string;
    password: string;
}

interface ApiErrorData {
    message?: string;
}

const AUTH_QUERY_KEY = ['auth', 'admin-session'] as const;

export interface AdminUser {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    status?: string;
    exp?: number;
}

interface AdminSession {
    isAuthenticated: boolean;
    user?: AdminUser;
}

export function useAdminSession() {
    return useQuery({
        queryKey: AUTH_QUERY_KEY,
        queryFn: async (): Promise<AdminSession> => {
            const response = await apiClient.get<AdminSession['user']>('/admin/me');

            return {
                isAuthenticated: response.success,
                user: response.data,
            };
        },
        retry: false,
        staleTime: 60 * 1000,
    });
}

export function useLoginAdmin() {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['auth', 'login-admin'],
        mutationFn: (payload: LoginPayload) => apiClient.login<null>(payload),
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
            toast.success(response.message || 'Login successful!');
            router.replace('/dashboard');
            router.refresh();
        },
        onError: (error: AxiosError<ApiErrorData>) => {
            const errorMessage =
                error?.response?.data?.message ||
                error?.message ||
                'Login failed. Please try again.';
            toast.error(errorMessage);
        },
    });
}

export function useLogout() {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['auth', 'logout-admin'],
        mutationFn: () => apiClient.logout(),
        onSuccess: () => {
            queryClient.setQueryData(AUTH_QUERY_KEY, { isAuthenticated: false });
            queryClient.clear();
            toast.success('Logged out successfully');
            router.replace('/login');
            router.refresh();
        },
        onError: () => {
            toast.error('Failed to logout');
        },
    });
}
