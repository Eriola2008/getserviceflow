export type ChecklistItem = {
    id: number;
    checklist_id: number;
    label: string;
    position: number;
};

export type Checklist = {
    id: number;
    organization_id: number;
    service_id: number | null;
    name: string;
    is_active: boolean;
    items: ChecklistItem[];
    items_count?: number;
    service?: { id: number; name: string } | null;
    can: {
        update: boolean;
        deactivate: boolean;
        reactivate: boolean;
    };
};

export type ChecklistServiceOption = {
    id: number;
    name: string;
};
