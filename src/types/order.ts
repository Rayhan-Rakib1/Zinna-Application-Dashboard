export type OrderStatus =
    | "PENDING"
    | "CONFIRMED"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED"
    | "COMPLETED"
    | "CANCELLED"
    | "RETURNED"
    | "REFUNDED";

export type PaymentMethod = "COD" | "BKASH" | "NAGAD" | "ROCKET" | "CARD" | "SSLCOMMERZ";

export type PaymentStatus = "UNPAID" | "PAID" | "REFUND_PENDING" | "REFUNDED" | "FAILED";

export interface IOrderStatusHistory {
    previous_status: OrderStatus | null;
    new_status: OrderStatus;
    changed_by?: string | null;
    changed_at: string;
    note?: string | null;
}

export interface IPaymentStatusHistory {
    previous_status: PaymentStatus | null;
    new_status: PaymentStatus;
    changed_by?: string | null;
    changed_at: string;
    note?: string | null;
}

export interface IOrderCustomer {
    _id: string;
    name: string;
    email?: string | null;
    phone?: string | null;
    profile_picture?: string | null;
    status?: "ACTIVE" | "BLOCKED";
    created_at?: string;
    updated_at?: string;
}

export interface IOrderItem {
    _id: string;
    product_name: string;
    variant_name?: string | null;
    product_image?: string | null;
    attributes?: Record<string, unknown> | null;
    unit_price: number;
    compare_at_price?: number;
    quantity: number;
    subtotal: number;
    discount?: number;
    total?: number;
}

export interface IOrderCoupon {
    coupon_code?: string;
    coupon_type?: "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";
    discount_value?: number;
    discount_applied?: number;
    max_discount_amount?: number;
}

export interface IOrder {
    _id: string;
    order_number: string;
    order_search_key?: string;
    order_short_code?: string;
    customer: string | IOrderCustomer | null;
    shipping_full_name: string;
    shipping_phone: string;
    shipping_area: string;
    shipping_address_line: string;
    shipping_city: string;
    shipping_district: string;
    subtotal: number;
    shipping_cost: number;
    discount: number;
    total: number;
    status: OrderStatus;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    transaction_id?: string | null;
    paid_at?: string | null;
    courier_name?: string | null;
    tracking_number?: string | null;
    confirmed_at?: string | null;
    processing_at?: string | null;
    shipped_at?: string | null;
    delivered_at?: string | null;
    completed_at?: string | null;
    cancelled_at?: string | null;
    returned_at?: string | null;
    refunded_at?: string | null;
    notes?: string | null;
    customer_notes?: string | null;
    coupon?: IOrderCoupon | null;
    status_history?: IOrderStatusHistory[];
    payment_status_history?: IPaymentStatusHistory[];
    item_count?: number;
    order_items?: IOrderItem[];
    created_at: string;
    updated_at: string;
}

export interface IOrderMeta {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
}

export interface IOrderResponse {
    data: IOrder[];
    meta: IOrderMeta;
}

export interface IOrderFilters {
    page?: number;
    limit?: number;
    status?: OrderStatus;
    searchTerm?: string;
}

export interface IAdminCreateOrderItemInput {
    product: string;
    variant?: string;
    quantity: number;
}

export interface IAdminCreateOrderPayload {
    customer: {
        name: string;
        phone: string;
        email?: string;
    };
    items: IAdminCreateOrderItemInput[];
    coupon_code?: string;
    shipping: {
        label?: string;
        district: string;
        city?: string;
        area?: string;
        address_line: string;
        customer_notes?: string;
    };
    payment_method: "COD";
    notes?: string;
}
