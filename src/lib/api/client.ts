import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { getDashboardApiBaseUrl } from '@/lib/api/base-url';

const API_BASE_URL = getDashboardApiBaseUrl();

interface ApiResponse<T = unknown> {
    statusCode: number;
    success: boolean;
    message: string;
    data: T;
}

interface ApiErrorResponse {
    statusCode: number;
    success: boolean;
    message: string;
    data?: unknown;
}

class ApiClient {
    private axiosInstance: AxiosInstance;

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: API_BASE_URL,
            withCredentials: true,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.axiosInstance.interceptors.request.use(
            (config) => {
                delete config.headers.Authorization;
                return config;
            },
            (error) => Promise.reject(error)
        );

        this.axiosInstance.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    handleUnauthorized();
                }
                return Promise.reject(error);
            }
        );
    }

    // Login endpoint
    async login<T = string>(payload: { email: string; password: string }): Promise<ApiResponse<T>> {
        const response = await this.axiosInstance.post<ApiResponse<T>>('/admin/login', payload);
        return response.data;
    }

    async logout(): Promise<ApiResponse<null>> {
        const response = await this.axiosInstance.post<ApiResponse<null>>('/admin/logout');
        return response.data;
    }

    // Generic GET request
    async get<T = unknown>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.axiosInstance.get<ApiResponse<T>>(endpoint, config);
        return response.data;
    }

    // Generic POST request
    async post<T = unknown, D = unknown>(endpoint: string, data?: D, config?: AxiosRequestConfig<D>): Promise<ApiResponse<T>> {
        const response = await this.axiosInstance.post<ApiResponse<T>>(endpoint, data, config);
        return response.data;
    }

    // Generic PUT request
    async put<T = unknown, D = unknown>(endpoint: string, data?: D, config?: AxiosRequestConfig<D>): Promise<ApiResponse<T>> {
        const response = await this.axiosInstance.put<ApiResponse<T>>(endpoint, data, config);
        return response.data;
    }

    // Generic DELETE request
    async delete<T = unknown>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.axiosInstance.delete<ApiResponse<T>>(endpoint, config);
        return response.data;
    }

    // Get axios instance for advanced usage
    getAxiosInstance(): AxiosInstance {
        return this.axiosInstance;
    }
}

// Handle unauthorized response
function handleUnauthorized() {
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
    }
}

// Export singleton instance
export const apiClient = new ApiClient();
export type { ApiResponse, ApiErrorResponse };
