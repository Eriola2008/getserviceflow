import { usePage } from '@inertiajs/react';
import {
    Bell,
    CalendarClock,
    CheckSquare,
    Contact,
    CreditCard,
    FileText,
    Inbox,
    LayoutGrid,
    MessageCircle,
    Receipt,
    Users,
    Wallet,
    Wrench,
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as appointmentRequestsIndex } from '@/routes/appointment-requests';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billingIndex } from '@/routes/billing';
import { index as checklistsIndex } from '@/routes/checklists';
import { index as collectionsIndex } from '@/routes/collections';
import { index as contractsIndex } from '@/routes/contracts';
import { index as conversationsIndex } from '@/routes/conversations';
import { index as customersIndex } from '@/routes/customers';
import { index as invoicesIndex } from '@/routes/invoices';
import { page as notificationsPage } from '@/routes/notifications';
import { collaborators } from '@/routes/organization';
import { index as paymentsIndex } from '@/routes/payments';
import { index as servicesIndex } from '@/routes/services';
import { useAppLanguage } from '@/lib/app-i18n';
import type { NavItem } from '@/types';

/**
 * Source unique des rubriques de navigation principale, selon les permissions de
 * l'organisation courante — utilisé par `AppSidebar` (desktop/Sheet mobile) ET
 * `MobileBottomNav`, pour que les deux ne divergent jamais silencieusement.
 *
 * Correctif de précision (2026-12-25) : l'employé a sa PROPRE liste simplifiée, jamais une
 * version "allégée par omission" de celle d'owner/manager — même structure/style de sidebar,
 * mais Dashboard/Jobs/Checklists/Payments/Notifications SEULEMENT. Jamais Customers, Contracts,
 * Team members, Billing ; et Services est volontairement absent de ce menu même si la lecture du
 * catalogue reste autorisée côté Policy ailleurs dans l'app (simple décision de présentation, pas
 * un retrait de permission).
 */
export function useMainNavItems(): NavItem[] {
    const { organization, navCounts } = usePage().props;
    const { strings } = useAppLanguage();
    const t = strings.ownerNav;

    const isEmployee = organization?.role === 'employee';

    if (isEmployee) {
        return [
            {
                title: t.dashboard,
                shortTitle: t.home,
                href: dashboard(),
                icon: LayoutGrid,
            },
            {
                title: t.jobs,
                href: appointmentsIndex(),
                icon: CalendarClock,
                badge: navCounts?.jobs,
            },
            {
                title: t.checklists,
                href: checklistsIndex(),
                icon: CheckSquare,
                badge: navCounts?.checklists,
            },
            {
                title: t.payments,
                href: collectionsIndex(),
                icon: Wallet,
                badge: navCounts?.payments,
            },
            {
                title: t.chat,
                href: conversationsIndex(),
                icon: MessageCircle,
                badge: navCounts?.conversations,
            },
            { title: t.notifications, href: notificationsPage(), icon: Bell },
        ];
    }

    const items: NavItem[] = [
        {
            title: t.dashboard,
            shortTitle: t.home,
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    if (organization?.canManageCustomers) {
        items.push({
            title: t.customers,
            href: customersIndex(),
            icon: Contact,
        });
    }

    if (organization?.canManageServices) {
        items.push({
            title: strings.ownerNav.services,
            href: servicesIndex(),
            icon: Wrench,
        });
    }

    if (organization?.canManageContracts) {
        items.push({
            title: t.contracts,
            href: contractsIndex(),
            icon: FileText,
        });
    }

    if (organization?.canManageAppointments) {
        items.push({
            title: t.jobs,
            href: appointmentsIndex(),
            icon: CalendarClock,
            badge: navCounts?.jobs,
        });
        // Correctif de précision (2026-12-25) : visible directement dans la sidebar, jamais
        // seulement derrière la bannière de la page Jobs.
        items.push({
            title: t.requests,
            href: appointmentRequestsIndex(),
            icon: Inbox,
            badge: navCounts?.requests,
        });
    }

    if (organization?.canManageChecklists) {
        items.push({
            title: t.checklists,
            href: checklistsIndex(),
            icon: CheckSquare,
        });
    }

    if (organization?.canManageInvoices) {
        items.push({
            title: t.invoices,
            href: invoicesIndex(),
            icon: Receipt,
            badge: navCounts?.invoices,
        });
        items.push({ title: t.payments, href: paymentsIndex(), icon: Wallet });
    }

    if (organization?.canManageCollaborators) {
        items.push({
            title: t.teamMembers,
            href: collaborators(),
            icon: Users,
        });
    }

    if (organization?.role === 'owner') {
        items.push({
            title: t.billing,
            href: billingIndex(),
            icon: CreditCard,
        });
    }

    // Audit pré-lancement (2026-12-26) : jamais avant qu'une organisation existe — `/conversations`
    // exige un TenantContext résolu (voir `EnsureOrganizationIsActive`) et renvoie un 403 brut sans
    // organisation, un lien mort pour quiconque vient de s'inscrire mais n'a pas encore créé la
    // sienne (voir `EmptyOrganizationState` sur le tableau de bord).
    if (organization) {
        items.push({
            title: t.chat,
            href: conversationsIndex(),
            icon: MessageCircle,
            badge: navCounts?.conversations,
        });
    }

    return items;
}
