export type ContractStatusValue = 'active' | 'paused' | 'ended' | 'cancelled';

export type ContractFrequencyValue = 'once' | 'daily' | 'weekly' | 'monthly';

export type RecurrenceRule = {
    date?: string;
    interval?: number;
    days_of_week?: number[];
    day_of_month?: number;
};

export type ContractSchedule = {
    id: number;
    contract_id: number;
    frequency: ContractFrequencyValue;
    recurrence_rule: RecurrenceRule;
    start_date: string;
    end_date: string | null;
    start_time: string;
    is_active: boolean;
};

export type Contract = {
    id: number;
    organization_id: number;
    customer_id: number;
    service_id: number;
    title: string;
    unit_price: string;
    tax_rate: string;
    currency: string;
    status: ContractStatusValue;
    start_date: string;
    end_date: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
    customer?: { id: number; name: string };
    service?: { id: number; name: string };
    active_schedule?: ContractSchedule | null;
    can: {
        update: boolean;
        updateStatus: boolean;
    };
};

export type ContractCustomerOption = {
    id: number;
    name: string;
};

export type ContractServiceOption = {
    id: number;
    name: string;
    default_price: string;
    default_tax_rate: string;
    currency: string;
    estimated_duration_minutes: number;
};
