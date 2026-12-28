export type OrganizationRoleValue = 'owner' | 'manager' | 'employee';

export type OrganizationSummary = {
    id: number;
    name: string;
    timezone: string;
    role: OrganizationRoleValue | null;
    canManageCollaborators: boolean;
    canManageCustomers: boolean;
    canManageServices: boolean;
    canManageContracts: boolean;
    canManageAppointments: boolean;
    canManageChecklists: boolean;
    canManageInvoices: boolean;
};

export type OrganizationPaymentMethodType =
    | 'mobile_money'
    | 'bank_transfer'
    | 'paypal';

export type OrganizationPaymentMethod = {
    id?: number;
    type: OrganizationPaymentMethodType;
    label: string | null;
    account_name: string | null;
    account_number: string | null;
    link_or_email: string | null;
    is_active: boolean;
};

export type Organization = {
    id: number;
    name: string;
    slug: string;
    legal_name: string | null;
    email: string;
    phone: string | null;
    address: string | null;
    city: string | null;
    postal_code: string | null;
    country_code: string;
    currency: string;
    timezone: string;
    status: 'active' | 'suspended' | 'archived';
    payment_cash_accepted: boolean;
    payment_collection_method: 'cash_to_employee' | 'pay_directly' | null;
    payment_instructions: string | null;
    payment_methods: OrganizationPaymentMethod[];
    has_active_payment_method: boolean;
};

export type OrganizationMemberStatus = 'active' | 'suspended' | 'removed';

export type OrganizationMember = {
    id: number;
    organization_id: number;
    user_id: number;
    role: OrganizationRoleValue;
    job_title: string | null;
    status: OrganizationMemberStatus;
    joined_at: string | null;
    user: {
        id: number;
        name: string;
        email: string;
    };
    can: {
        update_role: boolean;
        deactivate: boolean;
        reactivate: boolean;
    };
};

export type OrganizationInvitationStatus =
    | 'pending'
    | 'accepted'
    | 'revoked'
    | 'expired';

export type OrganizationInvitation = {
    id: number;
    organization_id: number;
    email: string;
    role: OrganizationRoleValue;
    status: OrganizationInvitationStatus;
    expires_at: string;
    accepted_at: string | null;
    created_at: string;
};
