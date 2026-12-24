<!DOCTYPE html>
{{--
    Mode sombre désactivé partout (demande explicite du porteur du projet, 2026-12-24) : la
    production affichait un rendu "à moitié sombre" (sidebar/cartes sombres, fond principal
    resté clair) sur les machines dont les préférences système sont en mode sombre — le logo
    plein format (`AppLogoFull`) n'a d'ailleurs jamais eu de variante fond sombre (voir son
    propre commentaire), preuve que le mode sombre n'a jamais été entièrement conçu/testé sur
    tout le produit. Toujours `light`, quelle que soit la préférence système ou l'ancien cookie
    `appearance` d'un visiteur — voir aussi `use-appearance.tsx` (jamais réintroduire `.dark` ici
    sans l'avoir retiré là aussi, et inversement).
--}}
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" translate="no">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="author" content="Abiola Romdone Eriola">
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

        {{-- Inline style to set the HTML background color before app.css loads (never dark, see above) --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
        <link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- PWA (02_TECHNICAL_ARCHITECTURE.md §9): installable manifest + theme color. --}}
        <link rel="manifest" href="/manifest.webmanifest">
        <meta name="theme-color" content="#2563eb">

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
