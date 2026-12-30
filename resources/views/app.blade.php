<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" translate="no" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="google-site-verification" content="zKrYJrDejptK-TWSTbQ6doDavoAk_Y9rATZzhKU-geM" />

        {{-- Google Tag Manager --}}
        <script>
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-WT44DWPJ');
        </script>
        {{-- End Google Tag Manager --}}
        {{-- `viewport-fit=cover` + the `env(safe-area-inset-*)` CSS variables it unlocks (see
             app.css) let content/the mobile bottom nav extend edge-to-edge behind the iOS
             notch/home indicator instead of leaving a dead black bar — part of the installable,
             app-like feel (PWA mission, 2026-12-24), never applied without matching safe-area
             padding wherever it matters. --}}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="author" content="Abiola Romdone Eriola">

        {{-- PWA / "Add to Home Screen" (iOS reads these in addition to manifest.webmanifest;
             Android/desktop Chrome rely on the manifest alone, these are harmless no-ops there).
             `status-bar-style=default` deliberately, never `black-translucent`: this app supports
             both light AND dark themes, and a translucent bar would make the native status bar
             icons unreadable against a light background — accessibility/contrast takes priority
             over a more "immersive" look here. --}}
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="ServiceFlow">
        {{-- Site is 100% English by design (never French) and prices must render byte-for-byte
             as our own code emits them — browser/extension auto-translation (Chrome's
             "Translate to French?", Google Translate) has been observed silently rewriting
             rendered prices on /billing (e.g. "$9.99" -> "9,99 $"), which is unacceptable on a
             billing page. `translate="no"` (W3C attribute) + this meta tag (Google's own
             non-standard signal, needed because Chrome/Google Translate don't always honor the
             attribute alone) together tell every major translator to leave this page untouched. --}}
        <meta name="google" content="notranslate">

        {{-- Founder attribution for search engines (Schema.org Organization/Person, JSON-LD) —
             not rendered visually, read by crawlers only. --}}
        <script type="application/ld+json">
            {!! json_encode([
                '@@context' => 'https://schema.org',
                '@type' => 'Organization',
                'name' => 'GetServiceFlow',
                'url' => config('app.url'),
                'founder' => [
                    '@type' => 'Person',
                    'name' => 'Abiola Romdone Eriola',
                    'email' => 'contact.getserviceflow@gmail.com',
                    'address' => [
                        '@type' => 'PostalAddress',
                        'addressLocality' => 'Porto-Novo',
                        'addressRegion' => 'Ouando',
                        'addressCountry' => 'BJ',
                    ],
                ],
            ]) !!}
        </script>

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color immediately, before any CSS/JS has
             loaded — must match `:root`/`.dark` `--background` in app.css exactly (retour
             terrain, 2026-12-26 : ces deux paliers ont de vraies valeurs différentes désormais,
             plus un simple doublon), or there'd be a flash of the wrong color between this
             style and the stylesheet taking over. --}}
        <style>
            html {
                background-color: #f8fafc;
            }

            html.dark {
                background-color: #0f172a;
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
        <link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- PWA (02_TECHNICAL_ARCHITECTURE.md §9): installable manifest + theme color. Two
             `theme-color` tags (browsers pick whichever `media` query matches, standard behavior)
             so the OS chrome/status bar matches whichever theme is actually showing, never a
             fixed blue clashing with the dark background. --}}
        <link rel="manifest" href="/manifest.webmanifest">
        <meta name="theme-color" content="#0f172a">

        {{-- Retour terrain (2026-12-26) : sans ceci, un onglet/app PWA déjà ouvert continue
             d'exécuter le bundle JS chargé en mémoire au démarrage, même longtemps après un
             nouveau déploiement — `clients.claim()` (voir sw.blade.php) ne fait prendre le
             contrôle au nouveau Service Worker que pour les requêtes FUTURES, jamais pour le code
             JS déjà exécuté dans l'onglet courant. Un client resté sur une page ouverte depuis
             avant un déploiement pouvait ainsi se retrouver bloqué sur une version de l'app
             antérieure à une fonctionnalité entière (ex. la connexion unifiée), avec un
             comportement différent d'une page à l'autre selon ce qui avait déjà été mis en cache.
             `registration.update()` force une vérification immédiate au lieu d'attendre le
             contrôle (throttlé) du navigateur ; `controllerchange` + un rechargement UNIQUE (garde
             `refreshing`, jamais de boucle) applique la nouvelle version dès qu'elle est prête.

             Bug réel trouvé en testant un client réel de bout en bout (audit pré-lancement,
             2026-12-26) : `controllerchange` se déclenche aussi lors de la toute PREMIÈRE
             installation du Service Worker (première visite jamais sur l'appareil, aucun
             contrôleur préexistant) — pas seulement lors d'une vraie mise à jour. Un rechargement
             à ce moment-là, en plein milieu de la chaîne de connexion unifiée (essai `web` puis
             retentative silencieuse sur `client`, voir `resources/js/pages/auth/login.tsx`),
             interrompait la navigation Inertia juste après le succès et renvoyait le client sur
             `/login` tout frais — déconnecté en apparence alors que la connexion avait pourtant
             réussi côté serveur. `hadController` ne déclenche le rechargement que si CET onglet
             était déjà contrôlé par une version précédente — jamais lors d'une toute première
             installation, qui n'a par définition rien de périmé à remplacer. --}}
        <script>
            if ('serviceWorker' in navigator) {
                let refreshing = false;
                const hadController = navigator.serviceWorker.controller !== null;

                navigator.serviceWorker.addEventListener('controllerchange', function () {
                    if (refreshing || !hadController) {
                        return;
                    }

                    refreshing = true;
                    window.location.reload();
                });

                window.addEventListener('load', function () {
                    navigator.serviceWorker.register('/sw.js').then(function (registration) {
                        registration.update();
                    });
                });
            }
        </script>

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'ServiceFlow') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        {{-- Google Tag Manager (noscript) --}}
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WT44DWPJ"
            height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
        {{-- End Google Tag Manager (noscript) --}}

        <x-inertia::app />
    </body>
</html>
