import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const ACCENTS = [
    'bg-info/10 text-info',
    'bg-success/10 text-success',
    'bg-primary/10 text-primary',
] as const;

export default function ComingSoonCard({
    icon: Icon,
    title,
    description,
    badgeLabel,
    accentIndex = 0,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    badgeLabel: string;
    accentIndex?: number;
}) {
    const accent = ACCENTS[accentIndex % ACCENTS.length];

    return (
        <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border/70 bg-card p-6">
            <div
                aria-hidden="true"
                className={cn('absolute -top-10 -right-10 size-32 rounded-full blur-2xl', accent.split(' ')[0])}
            />

            <div className="flex items-start justify-between gap-3">
                <span className={cn('relative flex size-14 items-center justify-center rounded-2xl', accent)}>
                    <Icon className="size-7" />
                </span>
                <Badge variant="outline" className="text-muted-foreground">
                    {badgeLabel}
                </Badge>
            </div>

            <div className="relative">
                <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}
