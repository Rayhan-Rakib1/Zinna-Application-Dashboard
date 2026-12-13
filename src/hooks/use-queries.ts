'use client';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api/client';

/**
 * Hook for fetching paginated data with optimized caching
 * Perfect for tables, lists, and dashboards
 */
export function usePaginatedQuery<T = unknown>(
    endpoint: string,
    page: number = 1,
    limit: number = 10,
    options?: UseQueryOptions<ApiResponse<T>>,
) {
    return useQuery({
        queryKey: [endpoint, page, limit],
        queryFn: () =>
            apiClient.get<T>(
                `${endpoint}?page=${page}&limit=${limit}`
            ),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        ...options,
    });
}

/**
 * Hook for fetching single resource
 */
export function useQuery_<T = unknown>(
    endpoint: string,
    options?: UseQueryOptions<ApiResponse<T>>,
) {
    return useQuery({
        queryKey: [endpoint],
        queryFn: () => apiClient.get<T>(endpoint),
        staleTime: 10 * 60 * 1000, // 10 minutes
        gcTime: 15 * 60 * 1000, // 15 minutes
        ...options,
    });
}

/**
 * Hook for fetching list of items
 */
export function useListQuery<T = unknown>(
    endpoint: string,
    options?: UseQueryOptions<ApiResponse<T>>,
) {
    return useQuery({
        queryKey: [endpoint + '_list'],
        queryFn: () => apiClient.get<T>(endpoint),
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        ...options,
    });
}
