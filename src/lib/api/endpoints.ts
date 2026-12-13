/**
 * Centralized API endpoints
 * This provides type-safe access to all API endpoints
 */

export const API_ENDPOINTS = {
    // Auth
    AUTH: {
        LOGIN: '/admin/login',
        LOGOUT: '/admin/logout',
        VERIFY: '/admin/verify',
    },

    // Admin/User
    ADMIN: {
        PROFILE: '/admin/profile',
        UPDATE: '/admin/update',
        LIST: '/admin/list',
    },

    // Categories
    CATEGORIES: {
        LIST: '/category',
        CREATE: '/category',
        UPDATE: (id: string) => `/category/${id}`,
        DELETE: (id: string) => `/category/${id}`,
        DETAIL: (id: string) => `/category/${id}`,
    },

    // Products
    PRODUCTS: {
        LIST: '/product',
        CREATE: '/product',
        UPDATE: (id: string) => `/product/${id}`,
        DELETE: (id: string) => `/product/${id}`,
        DETAIL: (id: string) => `/product/${id}`,
    },

    // Landing Pages
    LANDING_PAGES: {
        LIST: '/landing-page/admin/all',
        CREATE: '/landing-page',
        UPDATE: (id: string) => `/landing-page/${id}`,
        DELETE: (id: string) => `/landing-page/${id}`,
        DETAIL: (id: string) => `/landing-page/admin/${id}`,
    },

    // Orders
    ORDERS: {
        LIST: '/order',
        ADMIN_LIST: '/order/admin/all',
        ADMIN_DETAIL: (id: string) => `/order/admin/${id}`,
        ADMIN_CREATE: '/order/admin/create',
        CREATE: '/order',
        UPDATE: (id: string) => `/order/${id}`,
        UPDATE_STATUS: (id: string) => `/order/admin/${id}/status`,
        UPDATE_PAYMENT_STATUS: (id: string) => `/order/admin/${id}/payment-status`,
        DELETE: (id: string) => `/order/${id}`,
        DETAIL: (id: string) => `/order/${id}`,
    },

    // Coupons
    COUPONS: {
        LIST: '/coupon',
        CREATE: '/coupon',
        UPDATE: (id: string) => `/coupon/${id}`,
        DELETE: (id: string) => `/coupon/${id}`,
        DETAIL: (id: string) => `/coupon/${id}`,
    },

    // Banners
    BANNERS: {
        LIST: '/banner/admin/all',
        CREATE: '/banner',
        UPDATE: (id: string) => `/banner/${id}`,
        DELETE: (id: string) => `/banner/${id}`,
        DETAIL: (id: string) => `/banner/${id}`,
        TOGGLE_ACTIVE: (id: string) => `/banner/${id}/toggle-active`,
    },

    // Variants
    VARIANTS: {
        LIST: '/variant',
        CREATE: '/variant',
        UPDATE: (id: string) => `/variant/${id}`,
        DELETE: (id: string) => `/variant/${id}`,
    },

    // Reviews
    REVIEWS: {
        LIST: '/review',
        CREATE: '/review',
        UPDATE: (id: string) => `/review/${id}`,
        DELETE: (id: string) => `/review/${id}`,
    },

    // Customers
    CUSTOMERS: {
        LIST: '/customer/all',
        CREATE: '/customer/create-customer',
        DETAIL: (id: string) => `/customer/${id}`,
        UPDATE_STATUS: (id: string) => `/customer/${id}/status`,
    },
};

/**
 * Example usage in components:
 * 
 * import { API_ENDPOINTS } from '@/lib/api/endpoints';
 * 
 * // For queries:
 * const { data } = useListQuery(API_ENDPOINTS.PRODUCTS.LIST);
 * 
 * // For mutations:
 * const { mutate } = useCreateMutation(
 *   API_ENDPOINTS.PRODUCTS.CREATE,
 *   [API_ENDPOINTS.PRODUCTS.LIST] // invalidate list on create
 * );
 */
