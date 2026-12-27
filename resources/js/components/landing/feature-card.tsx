import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function FeatureCard({
    icon: Icon,
    title,
    description,
    spotlight = false,
    className,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    spotlight?: boolean;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'group flex flex-col gap-4 rounded-3xl border border-white/20 bg-card/70 p-6 shadow-lg shadow-black/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 dark:border-white/10',
                spotlight
                    ? 'border-info/20 bg-gradient-to-br from-info/5 via-card/70 to-card/70 shadow-sm hover:shadow-lg hover:shadow-info/10'
                    : 'border-border/70 hover:shadow-lg',
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <span
                    className={cn(
                        'flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110',
                        spotlight
                            ? 'size-12 bg-info/15 text-info'
                            : 'size-10 bg-muted text-muted-foreground',
                    )}
                >
                    <Icon className={spotlight ? 'size-6' : 'size-5'} />
                </span>
            </div>

            <div>
                <h3
                    className={cn(
                        'font-semibold text-foreground',
                        spotlight ? 'text-lg' : 'text-base',
                    )}
                >
                    {title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                    {description}
                </p>
            </div>
        </div>
    );
}
