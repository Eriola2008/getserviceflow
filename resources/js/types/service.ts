export type ServiceVisibilityValue = 'all' | 'specific';

export type ServiceCustomerOption = {
    id: number;
    name: string;
};

export type Service = {
    id: number;
    organization_id: number;
    name: string;
    description: string | null;
    default_price: string | null;
    default_tax_rate: string | null;
    currency: string;
    estimated_duration_minutes: number;
    is_active: boolean;
    icon: string | null;
    visibility: ServiceVisibilityValue;
    customer_ids?: number[];
    created_at: string;
    updated_at: string;
    can: {
        update: boolean;
        deactivate: boolean;
        reactivate: boolean;
    };
};
