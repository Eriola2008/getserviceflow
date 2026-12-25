import { Link, usePage } from '@inertiajs/react';
import { Building2, ChevronRight } from 'lucide-react';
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
import { useMainNavItems } from '@/hooks/use-main-nav-items';
import { dashboard } from '@/routes';
import { edit as editOrganization } from '@/routes/organization';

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

    // Correctif de précision (2026-12-25) : espace employé simplifié — jamais les paramètres de
    // l'organisation, même en lecture seule (voir la même garde côté serveur dans
    // `OrganizationController::edit()`). Affiché sans lien pour l'employé, jamais un bouton mort.
    const isEmployee = organization.role === 'employee';

    const content = (
        <>
            <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent text-sidebar-accent-foreground">
                <Building2 className="size-4" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                    {organization.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                    {organization.role ? ROLE_LABELS[organization.role] : null}
                </span>
            </div>
            {!isEmployee && (
                <ChevronRight className="ml-auto size-4 text-muted-foreground" />
            )}
        </>
    );

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild={!isEmployee}>
                    {isEmployee ? (
                        content
                    ) : (
                        <Link
                            href={editOrganization()}
                            prefetch
                            onClick={() => isMobile && setOpenMobile(false)}
                        >
                            {content}
                        </Link>
                    )}
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}

export function AppSidebar() {
    const { isMobile, setOpenMobile } = useSidebar();

    const mainNavItems = useMainNavItems();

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
