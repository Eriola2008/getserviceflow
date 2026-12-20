import type { ImgHTMLAttributes } from 'react';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>;

/**
 * Marque ServiceFlow (icône seule) : recadrage au pixel près du lockup officiel
 * (`logo/logo.jpeg`), fond blanc détouré en transparence. Même dessin, mêmes couleurs,
 * mêmes proportions que l'original — aucune recréation.
 */
export default function AppLogoIcon(props: Props) {
    return (
        <img src="/images/brand/icon-master.png" alt="ServiceFlow" {...props} />
    );
}
