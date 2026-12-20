import type { ImgHTMLAttributes } from 'react';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>;

/**
 * Lockup complet ServiceFlow (icône + texte) : recadrage du lockup officiel
 * (`logo/logo.jpeg`), fond quasi-blanc conservé tel quel. Réservé aux emplacements sur fond
 * clair (pas de variante fond sombre fournie) : navigation publique, pied de page.
 */
export default function AppLogoFull(props: Props) {
    return (
        <img src="/images/brand/logo-full.png" alt="ServiceFlow" {...props} />
    );
}
