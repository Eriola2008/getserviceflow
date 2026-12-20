import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function FeatureCard({
    icon: Icon,
    title,
    description,
    available,
    comingSoonLabel,
    spotlight = false,
    className,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    available: boolean;
    comingSoonLabel: string;
    spotlight?: boolean;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 rounded-2xl border bg-card p-6 transition-shadow',
                spotlight
                    ? 'border-info/20 bg-gradient-to-br from-info/5 via-card to-card shadow-sm hover:shadow-md'
                    : 'border-border/70 hover:shadow-sm',
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <span
                    className={cn(
                        'flex items-center justify-center rounded-xl',
                        spotlight ? 'size-12 bg-info/15 text-info' : 'size-10 bg-muted text-muted-foreground',
                    )}
                >
                    <Icon className={spotlight ? 'size-6' : 'size-5'} />
                </span>

                {!available && (
                    <Badge variant="outline" className="shrink-0 text-muted-foreground">
                        {comingSoonLabel}
                    </Badge>
                )}
            </div>

            <div>
                <h3 className={cn('font-semibold text-foreground', spotlight ? 'text-lg' : 'text-base')}>
                    {title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}
