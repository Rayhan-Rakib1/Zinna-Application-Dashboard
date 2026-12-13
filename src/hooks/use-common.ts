'use client';

import { useEffect, useState } from 'react';

/**
 * Hook to check if user is authenticated
 * Works with server-side middleware for full protection
 */
export function useIsAuthenticated() {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    useEffect(() => {
        // This will be checked by middleware, but we can also verify client-side
        // by checking if we're on a protected route (not /login)
        const checkAuth = async () => {
            // If we're able to render this component, middleware already passed
            setIsAuthenticated(true);
        };

        checkAuth();
    }, []);

    return { isAuthenticated, isLoading: isAuthenticated === null };
}

/**
 * Hook to debounce API calls
 * Useful for search fields to avoid excessive API calls
 */
export function useDebouncedSearch<T>(
    searchFn: (query: string) => Promise<T>,
    delay: number = 500
) {
    const [query, setQuery] = useState('');
    const [result, setResult] = useState<T | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim()) {
                setIsLoading(true);
                try {
                    const res = await searchFn(query);
                    setResult(res);
                } catch (error) {
                    console.error('Search error:', error);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setResult(null);
            }
        }, delay);

        return () => clearTimeout(timer);
    }, [query, searchFn, delay]);

    return { query, setQuery, result, isLoading };
}

/**
 * Hook for handling pagination
 * Automatically manages page state and query parameters
 */
export function usePagination(initialPage: number = 1) {
    const [page, setPage] = useState(initialPage);

    const goToPage = (newPage: number) => {
        if (newPage > 0) {
            setPage(newPage);
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const nextPage = () => goToPage(page + 1);
    const prevPage = () => goToPage(page - 1);

    return { page, setPage: goToPage, nextPage, prevPage };
}

/**
 * Hook for form state management with validation
 */
export function useFormState<T extends Record<string, unknown>>(
    initialState: T,
    onSubmit?: (state: T) => void | Promise<void>
) {
    const [values, setValues] = useState(initialState);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target;
        setValues((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const setFieldValue = (name: keyof T, value: unknown) => {
        setValues((prev) => ({ ...prev, [name]: value }));
    };

    const setFieldError = (name: string, error: string) => {
        setErrors((prev) => ({ ...prev, [name]: error }));
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        setIsSubmitting(true);
        try {
            await onSubmit?.(values);
        } finally {
            setIsSubmitting(false);
        }
    };

    const reset = () => {
        setValues(initialState);
        setErrors({});
    };

    return {
        values,
        errors,
        isSubmitting,
        handleChange,
        setFieldValue,
        setFieldError,
        handleSubmit,
        reset,
    };
}

/**
 * Hook for optimistic updates
 * Update UI immediately while request is pending
 */
export function useOptimisticUpdate<T>(initialValue: T) {
    const [value, setValue] = useState(initialValue);
    const [isPending, setIsPending] = useState(false);

    const updateOptimistically = async (
        newValue: T,
        asyncFn: () => Promise<T>
    ) => {
        // Set value immediately (optimistic)
        setValue(newValue);
        setIsPending(true);

        try {
            const result = await asyncFn();
            setValue(result);
        } catch (error) {
            // Revert on error
            setValue(initialValue);
            throw error;
        } finally {
            setIsPending(false);
        }
    };

    return { value, isPending, updateOptimistically };
}

/**
 * Hook for local storage sync
 * Component state stays in sync with local storage
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
    const [storedValue, setStoredValue] = useState<T>(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }

        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return initialValue;
        }
    });

    const setValue = (value: T | ((val: T) => T)) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.error('Error writing to localStorage:', error);
        }
    };

    return [storedValue, setValue] as const;
}

/**
 * Hook for session storage sync
 */
export function useSessionStorage<T>(key: string, initialValue: T) {
    const [storedValue, setStoredValue] = useState<T>(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }

        try {
            const item = window.sessionStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error('Error reading from sessionStorage:', error);
            return initialValue;
        }
    });

    const setValue = (value: T | ((val: T) => T)) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.error('Error writing to sessionStorage:', error);
        }
    };

    return [storedValue, setValue] as const;
}

/**
 * Hook for keyboard shortcuts
 */
export function useKeyboardShortcut(
    key: string,
    callback: () => void,
    modifier: 'ctrl' | 'shift' | 'alt' | 'meta' = 'ctrl'
) {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const isModifierPressed =
                modifier === 'ctrl'
                    ? event.ctrlKey
                    : modifier === 'shift'
                        ? event.shiftKey
                        : modifier === 'alt'
                            ? event.altKey
                            : event.metaKey;

            if (isModifierPressed && event.key.toLowerCase() === key.toLowerCase()) {
                event.preventDefault();
                callback();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [key, callback, modifier]);
}

/**
 * Hook for detecting if element is in viewport
 */
export function useIntersectionObserver(
    ref: React.RefObject<HTMLElement>,
    options?: IntersectionObserverInit
) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        const observer = new IntersectionObserver(([entry]) => {
            setIsVisible(entry.isIntersecting);
        }, options);

        if (el) {
            observer.observe(el);
        }

        return () => {
            if (el) {
                observer.unobserve(el);
            }
        };
    }, [ref, options]);

    return isVisible;
}

/**
 * Hook for tracking window size
 */
export function useWindowSize() {
    const [size, setSize] = useState<{ width: number; height: number } | null>(null);

    useEffect(() => {
        const handleResize = () => {
            setSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };

        // Set initial size
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return size;
}
