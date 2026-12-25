<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" translate="no" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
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

        {{-- Inline style to set the HTML background color based on our theme in app.css — single
             unified dark palette (Lot 0, 2026-12-25), so both selectors match `:root`/`.dark`
             in app.css, which are now identical by design. --}}
        <style>
            html, html.dark {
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

        {{-- Écrans de démarrage iOS (PWA mobile, 2026-12-25) : Safari n'honore jamais le thème/
             l'icône seuls pendant le court instant entre le tap sur l'icône et le premier paint —
             sans ces balises, l'utilisateur voit un flash blanc. Une entrée par couple
             largeur/hauteur/ratio d'appareil réel (jamais une seule image générique qui serait
             étirée) ; `media` doit matcher EXACTEMENT device-width/device-height en pixels CSS,
             jamais les pixels physiques du fichier PNG référencé. --}}
        <link rel="apple-touch-startup-image" href="/splash/iphone-se-8.png" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-x-11pro-12mini-13mini.png" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-xr-11.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-xsmax-11promax.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-12-13-14.png" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-12-13-promax-14plus.png" media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-14-15-15pro.png" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
        <link rel="apple-touch-startup-image" href="/splash/iphone-14-15-promax.png" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">

        <script>
            if ('serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                    navigator.serviceWorker.register('/sw.js');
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
        <x-inertia::app />
    </body>
</html>
