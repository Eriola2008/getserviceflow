export type CustomerStatusValue = 'active' | 'archived';

export type CustomerPortalStatusValue = 'not_invited' | 'invited' | 'active';

export type Customer = {
    id: number;
    organization_id: number;
    customer_number: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    photo_consent_at: string | null;
    status: CustomerStatusValue;
    created_by: number | null;
    created_at: string;
    updated_at: string;
    // Portail client (2026-12-23) : présent uniquement sur customers/edit (CustomerController::edit()),
    // jamais sur la liste — `password` lui-même n'est jamais sérialisé (voir Customer::$hidden côté modèle).
    has_portal_access?: boolean;
    // Invitation client par e-mail (2026-12-24) : idem, uniquement sur customers/edit.
    portal_status?: CustomerPortalStatusValue;
    can: {
        update?: boolean;
        archive?: boolean;
        restore?: boolean;
        resend_invitation?: boolean;
    };
};

export type CustomerDuplicateMatch = {
    id: number;
    customer_number: string;
    name: string;
    email: string | null;
    phone: string | null;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
};
