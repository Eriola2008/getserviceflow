export type AppointmentRequestStatusValue =
    | 'pending'
    | 'awaiting_price_acceptance'
    | 'approved'
    | 'declined';

export type PaymentCollectionMethodValue = 'cash_to_employee' | 'pay_directly';

export type PaymentTimingValue = 'before_work' | 'after_validation';

export type AppointmentRequestItemRecord = {
    id: number;
    icon: string | null;
    label: string;
    quantity: number;
    is_custom: boolean;
};

export type AppointmentRequestRecord = {
    id: number;
    title: string | null;
    requested_start_at: string | null;
    notes: string | null;
    proposed_price: string | null;
    final_price: string | null;
    offered_start_at: string | null;
    payment_collection_method: PaymentCollectionMethodValue | null;
    payment_timing: PaymentTimingValue | null;
    decline_reason: string | null;
    status: AppointmentRequestStatusValue;
    journey_step: string | null;
    currency: string;
    created_at: string;
    customer: { id: number; name: string } | null;
    service: { id: number; name: string } | null;
    items: AppointmentRequestItemRecord[];
    offered_member: { id: number; user: { id: number; name: string } } | null;
    photo_urls: string[];
    voice_url: string | null;
};
