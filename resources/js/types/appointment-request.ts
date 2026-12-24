export type AppointmentRequestStatusValue = 'pending' | 'approved' | 'declined';

export type AppointmentRequestRecord = {
    id: number;
    requested_start_at: string;
    notes: string | null;
    status: AppointmentRequestStatusValue;
    created_at: string;
    customer: { id: number; name: string } | null;
    service: { id: number; name: string } | null;
};
