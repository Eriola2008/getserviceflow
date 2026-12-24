import { Link, usePage } from '@inertiajs/react';
import {
    Building2,
    CalendarClock,
    CheckSquare,
    ChevronRight,
    Contact,
    CreditCard,
    FileText,
    LayoutGrid,
    Receipt,
    Users,
    Wallet,
    Wrench,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { InstallAppButton } from '@/components/install-app-button';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billingIndex } from '@/routes/billing';
import { index as checklistsIndex } from '@/routes/checklists';
import { index as contractsIndex } from '@/routes/contracts';
import { index as customersIndex } from '@/routes/customers';
import { index as invoicesIndex } from '@/routes/invoices';
import { collaborators, edit as editOrganization } from '@/routes/organization';
import { index as paymentsIndex } from '@/routes/payments';
import { index as servicesIndex } from '@/routes/services';
import type { NavItem } from '@/types';

const ROLE_LABELS: Record<string, string> = {
    owner: 'Owner',
    manager: 'Manager',
    employee: 'Employee',
};

function ActiveOrganization() {
    const { organization } = usePage().props;
    const { isMobile, setOpenMobile } = useSidebar();

    if (!organization) {
        return null;
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild>
                    <Link
                        href={editOrganization()}
                        prefetch
                        onClick={() => isMobile && setOpenMobile(false)}
                    >
                        <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent text-sidebar-accent-foreground">
                            <Building2 className="size-4" />
                        </div>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                            <span className="truncate font-medium">
                                {organization.name}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">
                                {organization.role
                                    ? ROLE_LABELS[organization.role]
                                    : null}
                            </span>
                        </div>
                        <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}

export function AppSidebar() {
    const { organization } = usePage().props;
    const { isMobile, setOpenMobile } = useSidebar();

    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    if (organization?.canManageCustomers) {
        mainNavItems.push({
            title: 'Customers',
            href: customersIndex(),
            icon: Contact,
        });
    }

    if (organization?.canManageServices) {
        mainNavItems.push({
            title: 'Services',
            href: servicesIndex(),
            icon: Wrench,
        });
    }

    if (organization?.canManageContracts) {
        mainNavItems.push({
            title: 'Contracts',
            href: contractsIndex(),
            icon: FileText,
        });
    }

    if (organization?.canManageAppointments) {
        mainNavItems.push({
            title: 'Appointments',
            href: appointmentsIndex(),
            icon: CalendarClock,
        });
    }

    if (organization?.canManageChecklists) {
        mainNavItems.push({
            title: 'Checklists',
            href: checklistsIndex(),
            icon: CheckSquare,
        });
    }

    if (organization?.canManageInvoices) {
        mainNavItems.push({
            title: 'Invoices',
            href: invoicesIndex(),
            icon: Receipt,
        });

        // Même permission que les factures (`PaymentPolicy`/`InvoicePolicy` : FULL owner/FULL
        // manager/NONE employee) — page en lecture seule tous clients/factures confondus.
        mainNavItems.push({
            title: 'Payments',
            href: paymentsIndex(),
            icon: Wallet,
        });
    }

    if (organization?.canManageCollaborators) {
        mainNavItems.push({
            title: 'Team members',
            href: collaborators(),
            icon: Users,
        });
    }

    // Même restriction que BillingController (Gate::allows('manage-organization')) — owner
    // uniquement, jamais dupliquée en dur : le rôle exposé ici fait seulement foi côté
    // présentation, la Policy/Gate reste la seule autorité réelle côté serveur.
    if (organization?.role === 'owner') {
        mainNavItems.push({
            title: 'Billing',
            href: billingIndex(),
            icon: CreditCard,
        });
    }

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link
                                href={dashboard()}
                                prefetch
                                onClick={() => isMobile && setOpenMobile(false)}
                            >
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <ActiveOrganization />
                <NavMain items={mainNavItems} label="General" />
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <InstallAppButton />
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
