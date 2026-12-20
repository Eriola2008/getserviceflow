export type Service = {
    id: number;
    organization_id: number;
    name: string;
    description: string | null;
    default_price: string;
    default_tax_rate: string;
    currency: string;
    estimated_duration_minutes: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    can: {
        update: boolean;
        deactivate: boolean;
        reactivate: boolean;
    };
};
