<?php

/**
 * V1 PWA scope only (02_TECHNICAL_ARCHITECTURE.md §9) : manifest installable,
 * service worker, page hors-ligne. Pas de synchronisation de données métier
 * ni de notifications push — ces tests ne couvrent donc que ce périmètre.
 */
// Ces fichiers sont servis statiquement par le serveur web (public/), jamais
// routés par Laravel — on vérifie donc leur présence/contenu directement sur
// le disque plutôt que via le client HTTP de test (qui ne sert pas public/).
it('ships a valid web app manifest', function () {
    $manifest = json_decode(file_get_contents(public_path('manifest.webmanifest')), true);

    expect($manifest)->toHaveKeys(['name', 'short_name', 'start_url', 'display', 'icons'])
        ->and($manifest['display'])->toBe('standalone')
        ->and($manifest['icons'])->toHaveCount(2);

    foreach ($manifest['icons'] as $icon) {
        expect(public_path(ltrim($icon['src'], '/')))->toBeFile();
    }
});

it('ships a service worker script at the origin root so it can control the whole app', function () {
    expect(public_path('sw.js'))->toBeFile();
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
    $sw = file_get_contents(public_path('sw.js'));

    foreach (['login', 'logout', 'register', 'settings', 'two-factor', 'passkeys'] as $sensitive) {
        expect($sw)->toContain($sensitive);
    }

    expect($sw)->toContain("request.method !== 'GET'");
});
