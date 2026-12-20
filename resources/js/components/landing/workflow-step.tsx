import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function WorkflowStep({
    index,
    title,
    description,
    available,
    comingSoonLabel,
    isLast = false,
}: {
    index: number;
    title: string;
    description: string;
    available: boolean;
    comingSoonLabel: string;
    isLast?: boolean;
}) {
    return (
        <div className="relative flex gap-4 pb-10 last:pb-0">
            {!isLast && (
                <span className="absolute top-10 left-5 h-[calc(100%-1.5rem)] w-px bg-border" aria-hidden="true" />
            )}

            <span
                className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                    available ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                )}
            >
                {index}
            </span>

            <div className="pt-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    {!available && (
                        <Badge variant="outline" className="text-muted-foreground">
                            {comingSoonLabel}
                        </Badge>
                    )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}
