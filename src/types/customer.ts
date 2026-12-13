export type CustomerStatus = "ACTIVE" | "BLOCKED";
export type AuthProvider = "EMAIL_PASSWORD" | "GOOGLE";

export interface ICustomer {
    _id: string;
    email?: string | null;
    name: string;
    phone?: string | null;
    profile_picture?: string | null;
    status: CustomerStatus;
    auth_provider: AuthProvider;
    last_login_at?: string | null;
    created_at: string;
    updated_at: string;
}

export interface ICustomerMeta {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
}

export interface ICustomerResponse {
    data: ICustomer[];
    meta: ICustomerMeta;
}

export interface ICustomerFilters {
    page?: number;
    limit?: number;
    status?: CustomerStatus | "ALL";
    searchTerm?: string;
}
