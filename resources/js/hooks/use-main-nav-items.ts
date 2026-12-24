import { usePage } from '@inertiajs/react';
import {
    CalendarClock,
    CheckSquare,
    Contact,
    CreditCard,
    FileText,
    LayoutGrid,
    Receipt,
    Users,
    Wallet,
    Wrench,
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billingIndex } from '@/routes/billing';
import { index as checklistsIndex } from '@/routes/checklists';
import { index as contractsIndex } from '@/routes/contracts';
import { index as customersIndex } from '@/routes/customers';
import { index as invoicesIndex } from '@/routes/invoices';
import { collaborators } from '@/routes/organization';
import { index as paymentsIndex } from '@/routes/payments';
import { index as servicesIndex } from '@/routes/services';
import type { NavItem } from '@/types';

/**
 * Source unique des rubriques de navigation principale, selon les permissions de
 * l'organisation courante — utilisé par `AppSidebar` (desktop/Sheet mobile) ET
 * `MobileBottomNav`, pour que les deux ne divergent jamais silencieusement.
 */
export function useMainNavItems(): NavItem[] {
    const { organization } = usePage().props;

    const items: NavItem[] = [
        {
            title: 'Tableau de bord',
            shortTitle: 'Accueil',
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    if (organization?.canManageCustomers) {
        items.push({ title: 'Clients', href: customersIndex(), icon: Contact });
    }

    if (organization?.canManageServices) {
        items.push({ title: 'Services', href: servicesIndex(), icon: Wrench });
    }

    if (organization?.canManageContracts) {
        items.push({ title: 'Contrats', href: contractsIndex(), icon: FileText });
    }

    if (organization?.canManageAppointments) {
        items.push({ title: 'Missions', href: appointmentsIndex(), icon: CalendarClock });
    }

    if (organization?.canManageChecklists) {
        items.push({ title: 'Checklists', href: checklistsIndex(), icon: CheckSquare });
    }

    if (organization?.canManageInvoices) {
        items.push({ title: 'Factures', href: invoicesIndex(), icon: Receipt });
        items.push({ title: 'Paiements', href: paymentsIndex(), icon: Wallet });
    }

    if (organization?.canManageCollaborators) {
        items.push({ title: 'Équipe', href: collaborators(), icon: Users });
    }

    if (organization?.role === 'owner') {
        items.push({ title: 'Facturation', href: billingIndex(), icon: CreditCard });
    }

    return items;
}
