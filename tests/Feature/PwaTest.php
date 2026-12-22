<?php

/**
 * V1 PWA scope only (02_TECHNICAL_ARCHITECTURE.md §9) : manifest installable,
 * service worker, page hors-ligne. Pas de synchronisation de données métier
 * ni de notifications push — ces tests ne couvrent donc que ce périmètre.
 */
// manifest.webmanifest et offline.html sont servis statiquement par le serveur web (public/),
// jamais routés par Laravel — on vérifie donc leur présence/contenu directement sur le disque.
// sw.js, lui, est servi par une route (routes/web.php, resources/views/sw.blade.php) afin que son
// CACHE_VERSION dérive du hash du manifest Vite — on le vérifie donc via le client HTTP de test.
it('ships a valid web app manifest', function () {
    $manifest = json_decode(file_get_contents(public_path('manifest.webmanifest')), true);

    expect($manifest)->toHaveKeys(['name', 'short_name', 'start_url', 'display', 'icons'])
        ->and($manifest['display'])->toBe('standalone')
        ->and($manifest['icons'])->toHaveCount(2);

    foreach ($manifest['icons'] as $icon) {
        expect(public_path(ltrim($icon['src'], '/')))->toBeFile();
    }
});

it('serves a service worker script at the origin root so it can control the whole app', function () {
    $response = $this->get('/sw.js');

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/javascript');
    expect($response->headers->get('Cache-Control'))->toContain('no-cache');
});

it('ships an offline fallback page', function () {
    expect(public_path('offline.html'))->toBeFile();
});

it('references the manifest and registers the service worker on every page', function () {
    $response = $this->get('/');

    $response->assertOk();
    $response->assertSee('manifest.webmanifest', false);
    $response->assertSee("serviceWorker.register('/sw.js')", false);
});

it('never caches sensitive account routes in the service worker (network only)', function () {
    $sw = $this->get('/sw.js')->getContent();

    foreach (['login', 'logout', 'register', 'settings', 'two-factor', 'passkeys'] as $sensitive) {
        expect($sw)->toContain($sensitive);
    }

    expect($sw)->toContain("request.method !== 'GET'");
});

it('ties the service worker cache version to the Vite build manifest, never a hand-maintained string', function () {
    $sw = $this->get('/sw.js')->getContent();

    $manifestHash = substr(md5_file(public_path('build/manifest.json')), 0, 12);

    expect($sw)->toContain("const CACHE_VERSION = 'serviceflow-static-{$manifestHash}'");
});
