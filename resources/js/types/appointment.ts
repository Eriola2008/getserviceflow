export type AppointmentStatusValue =
    | 'scheduled'
    | 'confirmed'
    | 'in_progress'
    | 'awaiting_validation'
    | 'completed'
    | 'cancelled'
    | 'no_show';

export type AppointmentAssignedMember = {
    id: number;
    user_id: number;
    pivot: {
        assigned_at: string;
    };
    user: {
        id: number;
        name: string;
    };
};

export type AppointmentStatusHistoryEntry = {
    id: number;
    old_status: AppointmentStatusValue | null;
    new_status: AppointmentStatusValue;
    comment: string | null;
    created_at: string;
    changed_by: {
        id: number;
        name: string;
    } | null;
};

export type PriceAdjustmentStatusValue = 'pending' | 'approved' | 'declined';

export type Appointment = {
    id: number;
    organization_id: number;
    customer_id: number;
    contract_id: number | null;
    service_id: number;
    title: string;
    description: string | null;
    address: string | null;
    unit_price: string;
    tax_rate: string;
    currency: string;
    payment_collection_method: 'cash_to_employee' | 'pay_directly' | null;
    scheduled_start_at: string;
    scheduled_end_at: string;
    started_at: string | null;
    completed_at: string | null;
    actual_duration_minutes: number | null;
    adjusted_price: string | null;
    adjustment_reason: string | null;
    price_adjustment_status: PriceAdjustmentStatusValue | null;
    price_adjustment_decline_reason: string | null;
    price_adjusted_by: { id: number; name: string } | null;
    status: AppointmentStatusValue;
    journey_step: string | null;
    cancellation_reason: string | null;
    rescheduled_to_appointment_id: number | null;
    created_at: string;
    updated_at: string;
    customer?: AppointmentCustomerDetails;
    service?: { id: number; name: string };
    contract?: { id: number; title: string } | null;
    assigned_members?: AppointmentAssignedMember[];
    status_history?: AppointmentStatusHistoryEntry[];
    photos?: AppointmentPhoto[];
    reports?: AppointmentReport[];
    messages?: AppointmentClientMessage[];
    internal_messages?: AppointmentInternalMessage[];
    can: {
        view: boolean;
        update: boolean;
        cancel: boolean;
        reschedule: boolean;
        assign: boolean;
        confirm: boolean;
        start: boolean;
        complete: boolean;
        validate: boolean;
        requestCorrection: boolean;
        noShow: boolean;
        managePhotos: boolean;
        submitReport: boolean;
        proposePriceAdjustment: boolean;
        reviewPriceAdjustment: boolean;
        postInternalMessage: boolean;
        manageClientMessages: boolean;
    };
};

export type AppointmentClientMessage = {
    id: number;
    author_type: 'customer' | 'owner';
    author_name: string;
    body: string;
    created_at: string;
};

export type AppointmentInternalMessage = {
    id: number;
    author_name: string;
    is_mine: boolean;
    body: string | null;
    has_voice_note: boolean;
    voice_duration_seconds: number | null;
    voice_url: string | null;
    created_at: string;
};

/**
 * Jamais de lien vers le module Clients depuis ces champs : un employé y accède uniquement dans
 * le cadre d'une intervention qui lui est assignée (04_SECURITY_AND_PERMISSIONS.md §3.1), jamais
 * via une route `/customers/*`.
 */
export type AppointmentCustomerDetails = {
    id: number;
    name: string;
    address: string | null;
    phone: string | null;
};

export type AppointmentPhotoType = 'before' | 'after' | null;

export type AppointmentPhoto = {
    id: number;
    original_filename: string;
    size_bytes: number;
    created_at: string;
    photo_type: AppointmentPhotoType;
    uploaded_by: { id: number; name: string } | null;
    can: {
        delete: boolean;
    };
};

export type ChecklistSnapshotItem = {
    id: number;
    label: string;
    position: number;
};

export type ChecklistAnswer = {
    checklist_item_id: number;
    checked: boolean;
    comment: string | null;
};

export type AppointmentReport = {
    id: number;
    notes: string | null;
    checklist_snapshot: ChecklistSnapshotItem[] | null;
    checklist_answers: ChecklistAnswer[] | null;
    corrects_report_id: number | null;
    submitted_at: string;
    checklist: { id: number; name: string } | null;
    submitted_by: { id: number; name: string } | null;
    photos: { id: number; original_filename: string }[];
};

export type AppointmentCustomerOption = {
    id: number;
    name: string;
    address: string | null;
};

export type AppointmentServiceOption = {
    id: number;
    name: string;
    default_price: string | null;
    default_tax_rate: string | null;
    currency: string;
    estimated_duration_minutes: number;
};

export type AppointmentMemberOption = {
    id: number;
    user_id: number;
    user: {
        id: number;
        name: string;
    };
};

export type AppointmentContractOption = {
    id: number;
    customer_id: number;
    service_id: number;
    title: string;
    customer?: { id: number; name: string };
    service?: { id: number; name: string };
};

export type AppointmentCalendarView = 'day' | 'week' | 'month';

export type AppointmentCalendarRange = {
    view: AppointmentCalendarView;
    date: string;
    start: string;
    end: string;
};
