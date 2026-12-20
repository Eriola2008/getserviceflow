import type { LucideIcon } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SectionEyebrow({
    children,
    icon: Icon = Sparkles,
    className,
}: {
    children: React.ReactNode;
    icon?: LucideIcon;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-info/20 bg-info/10 px-3 py-1 text-xs font-medium text-info',
                className,
            )}
        >
            <Icon className="size-3.5" />
            {children}
        </span>
    );
}
