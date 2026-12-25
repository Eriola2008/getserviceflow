import { Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({
    items,
    label = 'General',
}: {
    items: NavItem[];
    label?: string;
}) {
    const { isCurrentUrl } = useCurrentUrl();
    const { isMobile, setOpenMobile } = useSidebar();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href)}
                            tooltip={{ children: item.title }}
                        >
                            {/* Le Sheet mobile ne se ferme jamais tout seul après une navigation
                                (il n'écoute que le bouton de déclenchement) : sans ce onClick, le
                                tiroir reste ouvert par-dessus la page nouvellement chargée, donnant
                                l'illusion que le clic sur une rubrique n'a rien fait. */}
                            <Link
                                href={item.href}
                                prefetch
                                onClick={() => isMobile && setOpenMobile(false)}
                            >
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                                {!!item.badge && (
                                    <Badge
                                        variant="destructive"
                                        className="ml-auto h-5 min-w-5 justify-center rounded-full px-1 text-[10px]"
                                    >
                                        {item.badge > 9 ? '9+' : item.badge}
                                    </Badge>
                                )}
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
