import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PaginationLink } from '@/types';

export function Pagination({
    links,
    className,
}: {
    links: PaginationLink[];
    className?: string;
}) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav
            aria-label="Pagination"
            className={cn('flex items-center justify-center gap-1', className)}
        >
            {links.map((link, index) => {
                const isPrevious = index === 0;
                const isNext = index === links.length - 1;
                const label = isPrevious ? (
                    <ChevronLeft className="size-4" />
                ) : isNext ? (
                    <ChevronRight className="size-4" />
                ) : (
                    link.label
                );

                return (
                    <Button
                        key={`${link.label}-${index}`}
                        variant={link.active ? 'default' : 'outline'}
                        size="sm"
                        disabled={link.url === null}
                        asChild={link.url !== null}
                        className="min-w-9"
                    >
                        {link.url !== null ? (
                            <Link href={link.url} preserveScroll preserveState>
                                {label}
                            </Link>
                        ) : (
                            <span>{label}</span>
                        )}
                    </Button>
                );
            })}
        </nav>
    );
}
