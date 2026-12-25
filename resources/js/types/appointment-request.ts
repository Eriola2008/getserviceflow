export type AppointmentRequestStatusValue =
    | 'pending'
    | 'awaiting_price_acceptance'
    | 'approved'
    | 'declined';

export type PaymentCollectionMethodValue = 'cash_to_employee' | 'pay_directly';

export type AppointmentRequestRecord = {
    id: number;
    title: string | null;
    requested_start_at: string | null;
    notes: string | null;
    proposed_price: string | null;
    final_price: string | null;
    offered_start_at: string | null;
    payment_collection_method: PaymentCollectionMethodValue;
    decline_reason: string | null;
    status: AppointmentRequestStatusValue;
    currency: string;
    created_at: string;
    customer: { id: number; name: string } | null;
    service: { id: number; name: string } | null;
    offered_member: { id: number; user: { id: number; name: string } } | null;
    photo_urls: string[];
    voice_url: string | null;
};
