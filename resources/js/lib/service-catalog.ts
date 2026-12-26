import {
    AppWindow,
    Armchair,
    Bath,
    BedDouble,
    BedSingle,
    Bike,
    Blinds,
    Briefcase,
    Building2,
    Car,
    Castle,
    CookingPot,
    Grid2x2,
    HardHat,
    HelpCircle,
    House,
    Package,
    RectangleHorizontal,
    Sofa,
    Truck,
    Tv2,
    type LucideIcon,
} from 'lucide-react';

/**
 * Single source of truth for service icons, shared by the owner/manager catalog
 * (services/create.tsx, services/edit.tsx, services/index.tsx) and the customer-facing request
 * flow (client/appointment-requests/create.tsx, client/dashboard.tsx). Keys match the backend
 * allow-list in `App\Enums\ServiceIcon` — never render a raw/unknown icon string, always fall
 * back to `OTHER_ICON_KEY`.
 */
export type ServiceIconKey =
    | 'house'
    | 'apartment'
    | 'villa'
    | 'office'
    | 'living_room'
    | 'sofa'
    | 'armchair'
    | 'furniture'
    | 'bed'
    | 'mattress'
    | 'rug'
    | 'carpet'
    | 'curtain'
    | 'window'
    | 'kitchen'
    | 'bathroom'
    | 'construction_cleanup'
    | 'moving'
    | 'car'
    | 'motorcycle'
    | 'bike'
    | 'other';

export const OTHER_ICON_KEY: ServiceIconKey = 'other';

export const SERVICE_ICON_MAP: Record<ServiceIconKey, LucideIcon> = {
    house: House,
    apartment: Building2,
    villa: Castle,
    office: Briefcase,
    living_room: Tv2,
    sofa: Sofa,
    armchair: Armchair,
    furniture: Package,
    bed: BedDouble,
    mattress: BedSingle,
    rug: RectangleHorizontal,
    carpet: Grid2x2,
    curtain: Blinds,
    window: AppWindow,
    kitchen: CookingPot,
    bathroom: Bath,
    construction_cleanup: HardHat,
    moving: Truck,
    car: Car,
    motorcycle: Bike,
    bike: Bike,
    other: HelpCircle,
};

export function serviceIcon(key: string | null | undefined): LucideIcon {
    return SERVICE_ICON_MAP[(key as ServiceIconKey) ?? ''] ?? HelpCircle;
}

export type ServiceTemplate = {
    icon: ServiceIconKey;
    name: string;
    description: string;
    estimated_duration_minutes: number;
};

/**
 * Field feedback (2026-12-26): most organizations clean/wash the same handful of things — these
 * templates let an owner fill their catalog in one tap per item instead of typing each one from
 * scratch, with no price required. Never auto-created for an organization; purely a quick-add
 * shortcut on `services/create.tsx`.
 */
export const SERVICE_TEMPLATES: ServiceTemplate[] = [
    {
        icon: 'house',
        name: 'House cleaning',
        description: 'Full house cleaning.',
        estimated_duration_minutes: 180,
    },
    {
        icon: 'apartment',
        name: 'Apartment cleaning',
        description: 'Full apartment cleaning.',
        estimated_duration_minutes: 120,
    },
    {
        icon: 'villa',
        name: 'Villa cleaning',
        description: 'Full villa cleaning.',
        estimated_duration_minutes: 240,
    },
    {
        icon: 'office',
        name: 'Office cleaning',
        description: 'Office or workspace cleaning.',
        estimated_duration_minutes: 120,
    },
    {
        icon: 'living_room',
        name: 'Living room cleaning',
        description: 'Living room cleaning.',
        estimated_duration_minutes: 60,
    },
    {
        icon: 'sofa',
        name: 'Sofa cleaning',
        description: 'Sofa deep cleaning.',
        estimated_duration_minutes: 45,
    },
    {
        icon: 'armchair',
        name: 'Armchair cleaning',
        description: 'Armchair deep cleaning.',
        estimated_duration_minutes: 30,
    },
    {
        icon: 'furniture',
        name: 'Furniture cleaning',
        description: 'General furniture cleaning.',
        estimated_duration_minutes: 30,
    },
    {
        icon: 'bed',
        name: 'Bed cleaning',
        description: 'Bed frame and base cleaning.',
        estimated_duration_minutes: 30,
    },
    {
        icon: 'mattress',
        name: 'Mattress cleaning',
        description: 'Mattress deep cleaning.',
        estimated_duration_minutes: 45,
    },
    {
        icon: 'rug',
        name: 'Rug cleaning',
        description: 'Rug washing and cleaning.',
        estimated_duration_minutes: 60,
    },
    {
        icon: 'carpet',
        name: 'Carpet cleaning',
        description: 'Wall-to-wall carpet cleaning.',
        estimated_duration_minutes: 90,
    },
    {
        icon: 'curtain',
        name: 'Curtain cleaning',
        description: 'Curtain washing and cleaning.',
        estimated_duration_minutes: 45,
    },
    {
        icon: 'window',
        name: 'Window cleaning',
        description: 'Interior and exterior window cleaning.',
        estimated_duration_minutes: 60,
    },
    {
        icon: 'kitchen',
        name: 'Kitchen cleaning',
        description: 'Full kitchen cleaning.',
        estimated_duration_minutes: 90,
    },
    {
        icon: 'bathroom',
        name: 'Bathroom cleaning',
        description: 'Full bathroom cleaning.',
        estimated_duration_minutes: 60,
    },
    {
        icon: 'construction_cleanup',
        name: 'End-of-construction cleaning',
        description: 'Post-construction/renovation cleaning.',
        estimated_duration_minutes: 240,
    },
    {
        icon: 'moving',
        name: 'Move-in/move-out cleaning',
        description: 'Cleaning before or after a move.',
        estimated_duration_minutes: 180,
    },
    {
        icon: 'car',
        name: 'Car washing',
        description: 'Car interior and exterior washing.',
        estimated_duration_minutes: 60,
    },
    {
        icon: 'motorcycle',
        name: 'Motorcycle washing',
        description: 'Motorcycle washing.',
        estimated_duration_minutes: 30,
    },
    {
        icon: 'bike',
        name: 'Bike washing',
        description: 'Bicycle washing.',
        estimated_duration_minutes: 20,
    },
];

export const SERVICE_ICON_OPTIONS: { key: ServiceIconKey; label: string }[] = [
    { key: 'house', label: 'House' },
    { key: 'apartment', label: 'Apartment' },
    { key: 'villa', label: 'Villa' },
    { key: 'office', label: 'Office' },
    { key: 'living_room', label: 'Living room' },
    { key: 'sofa', label: 'Sofa' },
    { key: 'armchair', label: 'Armchair' },
    { key: 'furniture', label: 'Furniture' },
    { key: 'bed', label: 'Bed' },
    { key: 'mattress', label: 'Mattress' },
    { key: 'rug', label: 'Rug' },
    { key: 'carpet', label: 'Carpet' },
    { key: 'curtain', label: 'Curtain' },
    { key: 'window', label: 'Window' },
    { key: 'kitchen', label: 'Kitchen' },
    { key: 'bathroom', label: 'Bathroom' },
    { key: 'construction_cleanup', label: 'End-of-construction' },
    { key: 'moving', label: 'Moving' },
    { key: 'car', label: 'Car' },
    { key: 'motorcycle', label: 'Motorcycle' },
    { key: 'bike', label: 'Bike' },
    { key: 'other', label: 'Other' },
];
