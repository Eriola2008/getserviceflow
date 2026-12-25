import { useEffect, useRef, useState } from 'react';

function easeOutExpo(t: number): number {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Compte de 0 (ou de l'ancienne valeur) jusqu'à `value` sur ~700ms via requestAnimationFrame.
 * Saute directement à la valeur finale si `prefers-reduced-motion: reduce` est actif.
 */
export function AnimatedCounter({
    value,
    className,
}: {
    value: number;
    className?: string;
}) {
    const [display, setDisplay] = useState(value);
    const previousValue = useRef(value);

    useEffect(() => {
        const from = previousValue.current;
        const to = value;
        previousValue.current = value;

        if (from === to) {
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setDisplay(to);
            return;
        }

        const duration = 700;
        const start = performance.now();
        let frame: number;

        const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = easeOutExpo(progress);
            setDisplay(Math.round(from + (to - from) * eased));

            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [value]);

    return <span className={className}>{display}</span>;
}
