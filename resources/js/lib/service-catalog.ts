import {
    AppWindow,
    Armchair,
    Baby,
    Bath,
    BedDouble,
    BedSingle,
    Bike,
    Biohazard,
    Blinds,
    Briefcase,
    Building2,
    Car,
    CarFront,
    Castle,
    CookingPot,
    Grid2x2,
    HardHat,
    HelpCircle,
    House,
    Package,
    RectangleHorizontal,
    RockingChair,
    Sofa,
    Sparkles,
    Store,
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
    | 'chair'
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
    | 'car_seats'
    | 'motorcycle'
    | 'bike'
    | 'shop'
    | 'stroller'
    | 'deep_cleaning'
    | 'disinfection'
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
    chair: RockingChair,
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
    car_seats: CarFront,
    motorcycle: Bike,
    bike: Bike,
    shop: Store,
    stroller: Baby,
    deep_cleaning: Sparkles,
    disinfection: Biohazard,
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
    { key: 'chair', label: 'Chair' },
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
    { key: 'car_seats', label: 'Car seats' },
    { key: 'motorcycle', label: 'Motorcycle' },
    { key: 'bike', label: 'Bike' },
    { key: 'shop', label: 'Shop' },
    { key: 'stroller', label: 'Stroller' },
    { key: 'deep_cleaning', label: 'Deep cleaning' },
    { key: 'disinfection', label: 'Disinfection' },
    { key: 'other', label: 'Other' },
];

export type CatalogItem = {
    icon: ServiceIconKey;
    label: string;
};

export type CatalogCategory = {
    name: string;
    items: CatalogItem[];
};

/**
 * Annuaire universel client (demande explicite du porteur du projet, retour terrain,
 * 2026-12-26) : liste fixe de "tout ce qu'on peut nettoyer", indépendante du catalogue propre à
 * une organisation (`Service`, visibilité `all`/`specific`) — le client choisit dans CETTE liste,
 * jamais celle configurée par l'entreprise. Si l'entreprise choisie ne propose pas réellement tel
 * article, elle répond via "Autre"/la demande en Chat/facture (voir
 * `ClientAppointmentRequestController`), jamais bloqué ici. Groupée en quelques catégories pour
 * rester simple sur mobile (pas d'onglets, juste des sections dans le même défilement).
 */
export const UNIVERSAL_CLEANING_CATALOG: CatalogCategory[] = [
    {
        name: 'Furniture',
        items: [
            { icon: 'sofa', label: 'Sofa' },
            { icon: 'armchair', label: 'Armchair' },
            { icon: 'chair', label: 'Chair' },
            { icon: 'bed', label: 'Bed' },
            { icon: 'mattress', label: 'Mattress' },
            { icon: 'furniture', label: 'Other furniture' },
        ],
    },
    {
        name: 'Textiles & surfaces',
        items: [
            { icon: 'rug', label: 'Rug' },
            { icon: 'carpet', label: 'Carpet' },
            { icon: 'curtain', label: 'Curtains' },
            { icon: 'window', label: 'Windows' },
        ],
    },
    {
        name: 'Rooms & spaces',
        items: [
            { icon: 'kitchen', label: 'Kitchen' },
            { icon: 'bathroom', label: 'Bathroom' },
            { icon: 'living_room', label: 'Living room' },
            { icon: 'house', label: 'Whole house' },
            { icon: 'apartment', label: 'Apartment' },
            { icon: 'villa', label: 'Villa' },
            { icon: 'office', label: 'Office' },
            { icon: 'shop', label: 'Shop' },
        ],
    },
    {
        name: 'Vehicles & baby gear',
        items: [
            { icon: 'car', label: 'Car interior' },
            { icon: 'car_seats', label: 'Car seats' },
            { icon: 'motorcycle', label: 'Motorcycle' },
            { icon: 'bike', label: 'Bike' },
            { icon: 'stroller', label: 'Stroller' },
        ],
    },
    {
        name: 'Special services',
        items: [
            { icon: 'construction_cleanup', label: 'End-of-construction' },
            { icon: 'moving', label: 'Move-in / move-out' },
            { icon: 'deep_cleaning', label: 'Deep cleaning' },
            { icon: 'disinfection', label: 'Disinfection' },
        ],
    },
];
