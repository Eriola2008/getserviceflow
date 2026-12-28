export type InvoiceStatusValue =
    | 'draft'
    | 'issued'
    | 'sent'
    | 'payment_pending_verification'
    | 'paid'
    | 'cancelled';

export type PaymentProofStatusValue = 'pending' | 'approved' | 'declined';

export type PaymentProof = {
    id: number;
    submitted_by: string | null;
    submitted_by_type: 'customer' | 'employee';
    amount: string;
    paid_at: string;
    payment_method: PaymentMethodValue;
    payment_method_label: string;
    payment_reference: string | null;
    photo_url: string | null;
    status: PaymentProofStatusValue;
    status_label: string;
    decline_reason: string | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    created_at: string;
    can: {
        review: boolean;
    };
};

export type PaymentMethodValue =
    | 'cash'
    | 'bank_transfer'
    | 'cheque'
    | 'mobile_money'
    | 'card'
    | 'paypal'
    | 'other';

export type InvoiceItem = {
    id: number;
    invoice_id: number;
    service_id: number | null;
    description: string;
    quantity: string;
    unit_price: string;
    tax_rate: string;
    line_total: string;
    position: number;
};

export type Payment = {
    id: number;
    organization_id: number;
    customer_id: number;
    invoice_id: number;
    payment_reference: string | null;
    amount: string;
    currency: string;
    payment_method: PaymentMethodValue;
    paid_at: string;
    notes: string | null;
    customer?: { id: number; name: string };
    invoice?: { id: number; invoice_number: string | null };
    received_by?: { id: number; name: string } | null;
};

export type Invoice = {
    id: number;
    organization_id: number;
    customer_id: number;
    appointment_id: number | null;
    contract_id: number | null;
    invoice_number: string | null;
    status: InvoiceStatusValue;
    issue_date: string | null;
    due_date: string | null;
    subtotal: string;
    tax_amount: string;
    total_amount: string;
    currency: string;
    notes: string | null;
    issued_at: string | null;
    sent_at: string | null;
    created_at: string;
    updated_at: string;
    amount_paid: string;
    balance_due: string;
    is_overdue: boolean;
    customer?: { id: number; name: string };
    appointment?: { id: number; scheduled_start_at: string } | null;
    contract?: { id: number; title: string } | null;
    items?: InvoiceItem[];
    payments?: Payment[];
    payment_proofs?: PaymentProof[];
    can: {
        update: boolean;
        delete: boolean;
        updateStatus: boolean;
        recordPayment: boolean;
    };
};

export type InvoiceCustomerOption = {
    id: number;
    name: string;
};

export type InvoiceServiceOption = {
    id: number;
    name: string;
    default_price: string;
    default_tax_rate: string;
    currency: string;
};
