import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';

export default function ProductScreenshotFrame({
    src,
    alt,
    width = 1440,
    height = 860,
    eager = false,
    showBadge = true,
    className,
}: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    eager?: boolean;
    showBadge?: boolean;
    className?: string;
}) {
    return (
        <div className={cn('relative', className)}>
            <div className="rounded-3xl border border-border/60 bg-card p-2 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12),0_24px_48px_-16px_rgba(15,23,42,0.18)] sm:p-3">
                <img
                    src={src}
                    alt={alt}
                    width={width}
                    height={height}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full rounded-xl border border-border/40"
                />
            </div>

            {showBadge && (
                <div className="absolute -top-4 -left-4 flex size-11 items-center justify-center rounded-full bg-white shadow-lg">
                    <AppLogoIcon className="size-7" />
                </div>
            )}
        </div>
    );
}
