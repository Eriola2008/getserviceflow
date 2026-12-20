import { cn } from '@/lib/utils';

export default function PhoneFrame({
    src,
    alt,
    className,
}: {
    src: string;
    alt: string;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'relative mx-auto w-[260px] rounded-[2.5rem] border border-border/60 bg-card p-2.5 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12),0_24px_48px_-16px_rgba(15,23,42,0.2)] sm:w-[300px]',
                className,
            )}
        >
            <div className="absolute top-5 left-1/2 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-border" />

            <div className="overflow-hidden rounded-[2rem] border border-border/40 bg-background">
                <img
                    src={src}
                    alt={alt}
                    width={390}
                    height={844}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[390/844] w-full object-cover object-top"
                />
            </div>
        </div>
    );
}
