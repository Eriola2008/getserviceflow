import { useEffect, useState } from 'react';

/**
 * AJOUT 2 E (2026-12-25) : compte depuis `startedAt`, un horodatage FIXÉ CÔTÉ SERVEUR
 * (`StartAppointment::handle()`) — jamais depuis l'horloge du téléphone, qui sert uniquement à
 * rafraîchir l'affichage ici, jamais de preuve. Un employé qui change l'heure de son téléphone ne
 * peut donc pas falsifier la durée réelle : `startedAt` ne bouge pas, seul le compteur affiché le
 * ferait temporairement avant la prochaine synchronisation avec le serveur.
 */
export function LiveChronometer({ startedAt }: { startedAt: string }) {
    const [elapsedSeconds, setElapsedSeconds] = useState(() =>
        secondsSince(startedAt),
    );

    useEffect(() => {
        const interval = setInterval(
            () => setElapsedSeconds(secondsSince(startedAt)),
            1000,
        );

        return () => clearInterval(interval);
    }, [startedAt]);

    return (
        <span
            className="font-mono text-2xl font-bold text-primary tabular-nums"
            data-test="live-chronometer"
        >
            {formatElapsed(elapsedSeconds)}
        </span>
    );
}

function secondsSince(isoDate: string): number {
    return Math.max(
        0,
        Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000),
    );
}

function formatElapsed(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (value: number) => String(value).padStart(2, '0');

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
