'use client';

import { useMutation, UseMutationOptions, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api/client';

/**
 * Hook for POST/CREATE operations with automatic caching
 */
export function useCreateMutation<T = unknown, U = unknown>(
    endpoint: string,
    queryKeyToInvalidate?: string[],
    options?: UseMutationOptions<ApiResponse<T>, Error, U>,
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: U) => apiClient.post<T>(endpoint, data),
        onSuccess: (...args) => {
            if (queryKeyToInvalidate) {
                queryKeyToInvalidate.forEach((key) => {
                    queryClient.invalidateQueries({
                        queryKey: [key],
                        refetchType: 'active',
                    });
                });
            }
            options?.onSuccess?.(...args);
        },
        onError: (...args) => {
            options?.onError?.(...args);
        },
        ...options,
    });
}

/**
 * Hook for PUT/UPDATE operations with automatic caching
 */
export function useUpdateMutation<T = unknown, U = unknown>(
    endpoint: string,
    queryKeyToInvalidate?: string[],
    options?: UseMutationOptions<ApiResponse<T>, Error, U>,
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: U) => apiClient.put<T>(endpoint, data),
        onSuccess: (...args) => {
            if (queryKeyToInvalidate) {
                queryKeyToInvalidate.forEach((key) => {
                    queryClient.invalidateQueries({
                        queryKey: [key],
                        refetchType: 'active',
                    });
                });
            }
            options?.onSuccess?.(...args);
        },
        onError: (...args) => {
            options?.onError?.(...args);
        },
        ...options,
    });
}

/**
 * Hook for DELETE operations with automatic caching
 */
export function useDeleteMutation<T = unknown>(
    endpoint: string,
    queryKeyToInvalidate?: string[],
    options?: UseMutationOptions<ApiResponse<T>, Error, void>,
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => apiClient.delete<T>(endpoint),
        onSuccess: (...args) => {
            if (queryKeyToInvalidate) {
                queryKeyToInvalidate.forEach((key) => {
                    queryClient.invalidateQueries({
                        queryKey: [key],
                        refetchType: 'active',
                    });
                });
            }
            options?.onSuccess?.(...args);
        },
        onError: (...args) => {
            options?.onError?.(...args);
        },
        ...options,
    });
}

/**
 * Generic mutation hook for any endpoint
 */
export function useApiMutation<T = unknown, U = unknown>(
    endpoint: string,
    method: 'post' | 'put' | 'delete' = 'post',
    queryKeyToInvalidate?: string[],
    options?: UseMutationOptions<ApiResponse<T>, Error, U>,
) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: U) => {
            switch (method) {
                case 'post':
                    return apiClient.post<T>(endpoint, data);
                case 'put':
                    return apiClient.put<T>(endpoint, data);
                case 'delete':
                    return apiClient.delete<T>(endpoint);
                default:
                    return apiClient.post<T>(endpoint, data);
            }
        },
        onSuccess: (...args) => {
            if (queryKeyToInvalidate) {
                queryKeyToInvalidate.forEach((key) => {
                    queryClient.invalidateQueries({
                        queryKey: [key],
                        refetchType: 'active',
                    });
                });
            }
            options?.onSuccess?.(...args);
        },
        onError: (...args) => {
            options?.onError?.(...args);
        },
        ...options,
    });
}
