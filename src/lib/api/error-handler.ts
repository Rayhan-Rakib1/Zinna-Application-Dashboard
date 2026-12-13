/**
 * API Error Handler Utility
 * Standardized error handling across the app
 */

export class ApiError extends Error {
    constructor(
        public statusCode: number,
        message: string,
        public originalError?: unknown
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

interface ErrorResponse {
    response?: {
        data?: {
            message?: string;
        };
        status?: number;
    };
    message?: string;
    code?: string;
}

function isErrorResponse(error: unknown): error is ErrorResponse {
    return typeof error === 'object' && error !== null;
}

/**
 * Extract error message from various error responses
 */
export function getErrorMessage(error: unknown): string {
    if (isErrorResponse(error)) {
        if (error.response?.data?.message) {
            return error.response.data.message;
        }
        if (error.message) {
            return error.message;
        }
    }

    if (typeof error === 'string') {
        return error;
    }

    return 'An unexpected error occurred. Please try again.';
}

/**
 * Determine if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
    if (!isErrorResponse(error)) return false;
    return (
        !error.response ||
        error.message === 'Network Error' ||
        error.code === 'ECONNABORTED'
    );
}

/**
 * Determine if error is a 401 Unauthorized
 */
export function isUnauthorizedError(error: unknown): boolean {
    if (!isErrorResponse(error)) return false;
    return error.response?.status === 401;
}

/**
 * Determine if error is a 403 Forbidden
 */
export function isForbiddenError(error: unknown): boolean {
    if (!isErrorResponse(error)) return false;
    return error.response?.status === 403;
}

/**
 * Determine if error is a 404 Not Found
 */
export function isNotFoundError(error: unknown): boolean {
    if (!isErrorResponse(error)) return false;
    return error.response?.status === 404;
}

/**
 * Determine if error is a 400 Bad Request
 */
export function isBadRequestError(error: unknown): boolean {
    if (!isErrorResponse(error)) return false;
    return error.response?.status === 400;
}

/**
 * Determine if error is a server error (5xx)
 */
export function isServerError(error: unknown): boolean {
    if (!isErrorResponse(error)) return false;
    const status = error.response?.status;
    return status !== undefined && status >= 500 && status < 600;
}

/**
 * Get user-friendly error message based on error type
 */
export function getUserFriendlyErrorMessage(error: unknown): string {
    if (isNetworkError(error)) {
        return 'Network error. Please check your internet connection.';
    }

    if (isUnauthorizedError(error)) {
        return 'Your session has expired. Please login again.';
    }

    if (isForbiddenError(error)) {
        return 'You do not have permission to perform this action.';
    }

    if (isNotFoundError(error)) {
        return 'The requested resource was not found.';
    }

    if (isBadRequestError(error)) {
        return getErrorMessage(error) || 'Invalid request. Please check your input.';
    }

    if (isServerError(error)) {
        return 'Server error. Please try again later.';
    }

    return getErrorMessage(error);
}

/**
 * Retry logic for failed requests
 */
export async function retryRequest<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;

            if (isErrorResponse(error)) {
                const status = error.response?.status;
                if (status !== undefined && status < 500) {
                    throw error;
                }
            }

            if (attempt < maxRetries - 1) {
                await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
            }
        }
    }

    throw lastError;
}
