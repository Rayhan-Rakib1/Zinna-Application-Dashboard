import { QueryClient, DefaultOptions } from '@tanstack/react-query';

// Optimized React Query configuration for dashboard performance
const queryConfig: DefaultOptions = {
    queries: {
        // Shorter stale time for dashboard data (5 minutes)
        staleTime: 5 * 60 * 1000,

        // Keep data in cache for longer to avoid refetches (10 minutes)
        gcTime: 10 * 60 * 1000,

        // Disable automatic refetching on window focus for dashboard
        refetchOnWindowFocus: false,

        // Don't refetch on mount if data is still fresh
        refetchOnMount: false,

        // Disable automatic background refetch
        refetchOnReconnect: false,

        // Retry failed requests up to 1 time to avoid excessive requests
        retry: 1,

        // Network error handling
        networkMode: 'online',
    },
    mutations: {
        // Don't retry mutations by default (avoid duplicate operations)
        retry: 0,

        // Use a reasonable cache time for mutation results
        gcTime: 10 * 60 * 1000,
    },
};

export const queryClient = new QueryClient({
    defaultOptions: queryConfig,
});
