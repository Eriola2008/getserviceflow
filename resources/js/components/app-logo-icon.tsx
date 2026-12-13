import type { SVGAttributes } from 'react';

/**
 * Marque ServiceFlow : cercle plein (fiabilité, continuité) + coche (mission accomplie —
 * cœur du produit : interventions et rapports de nettoyage vérifiés). Composition originale,
 * pas une reprise d'un logo tiers.
 */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm-1.21 14.39-4.2-4.2 1.414-1.415 2.786 2.786 6.186-6.187 1.415 1.415-7.6 7.6Z"
            />
        </svg>
    );
}
