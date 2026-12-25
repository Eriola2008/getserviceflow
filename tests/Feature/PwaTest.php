<?php

use App\Enums\OrganizationRole;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;

/**
 * V1 PWA scope only (02_TECHNICAL_ARCHITECTURE.md §9) : manifest installable,
 * service worker, page hors-ligne. Pas de synchronisation de données métier
 * ni de notifications push — ces tests ne couvrent donc que ce périmètre.
 */
// offline.html est servi statiquement par le serveur web (public/), jamais routé par Laravel — on
// vérifie donc sa présence/contenu directement sur le disque. sw.js et manifest.webmanifest, eux,
// sont servis par une route (routes/web.php) : le premier parce que son CACHE_VERSION dérive du
// hash du manifest Vite, le second (correctif de précision, 2026-12-25) parce que `start_url` doit
// varier selon QUI est connecté (owner/manager/employé vs client vs invité) — trois espaces aux
// racines d'URL totalement différentes, jamais un seul fichier statique figé sur `/dashboard`.
it('ships a valid web app manifest for a guest, pointing at the public landing page', function () {
    $response = $this->get('/manifest.webmanifest');

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/manifest+json');

    $manifest = json_decode($response->getContent(), true);

    expect($manifest)->toHaveKeys(['name', 'short_name', 'start_url', 'display', 'icons'])
        ->and($manifest['display'])->toBe('standalone')
        ->and($manifest['start_url'])->toBe('/')
        ->and($manifest['icons'])->toHaveCount(3);

    foreach ($manifest['icons'] as $icon) {
        expect(public_path(ltrim($icon['src'], '/')))->toBeFile();
    }
});

it('points an owner/manager/employee at the team dashboard, never the client portal', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    $manifest = json_decode($this->actingAs($owner)->get('/manifest.webmanifest')->getContent(), true);

    expect($manifest['start_url'])->toBe('/dashboard')
        ->and($manifest['id'])->toBe('/dashboard')
        ->and($manifest['shortcuts'])->not->toBeEmpty();
});

it('points a customer at the client portal, never the team dashboard — the real bug this fixes', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    $manifest = json_decode(
        $this->actingAs($customer, 'customer')->get('/manifest.webmanifest')->getContent(),
        true,
    );

    expect($manifest['start_url'])->toBe('/client')
        ->and($manifest['id'])->toBe('/client');

    foreach ($manifest['shortcuts'] as $shortcut) {
        expect($shortcut['url'])->toStartWith('/client');
    }
});

/**
 * Icône "maskable" (mission PWA, 2026-12-24) : Android applique sa propre forme de masque
 * (cercle/squircle/carré arrondi selon le lanceur) sur une icône maskable — sans marge de
 * sécurité suffisante autour du contenu réel, ce masque rogne visuellement le logo. Le fond de
 * ce fichier est blanc PLEIN (jamais transparent, contrairement à l'icône "any") : le vrai
 * contenu à mesurer est l'étendue du logo bleu lui-même, détecté ici par écart de couleur par
 * rapport au blanc de fond, jamais par le canal alpha (toujours opaque partout sur ce fichier).
 */
it('ships a maskable icon with enough safe-zone padding to survive Android icon masking', function () {
    $manifest = json_decode($this->get('/manifest.webmanifest')->getContent(), true);

    $maskable = collect($manifest['icons'])->first(fn ($icon) => str_contains($icon['purpose'] ?? '', 'maskable'));
    expect($maskable)->not->toBeNull();

    $path = public_path(ltrim($maskable['src'], '/'));
    [$width, $height] = getimagesize($path);
    $image = imagecreatefrompng($path);

    $minX = $width;
    $minY = $height;
    $maxX = 0;
    $maxY = 0;

    for ($x = 0; $x < $width; $x += 2) {
        for ($y = 0; $y < $height; $y += 2) {
            $rgb = imagecolorat($image, $x, $y);
            $r = ($rgb >> 16) & 0xFF;
            $g = ($rgb >> 8) & 0xFF;
            $b = $rgb & 0xFF;

            // Un pixel proche du blanc pur (fond) n'est jamais compté comme "contenu".
            $isNearWhite = $r > 240 && $g > 240 && $b > 240;

            if (! $isNearWhite) {
                $minX = min($minX, $x);
                $maxX = max($maxX, $x);
                $minY = min($minY, $y);
                $maxY = max($maxY, $y);
            }
        }
    }

    $contentWidthRatio = ($maxX - $minX) / $width;
    $contentHeightRatio = ($maxY - $minY) / $height;

    expect($contentWidthRatio)->toBeLessThan(0.85)
        ->and($contentHeightRatio)->toBeLessThan(0.85);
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
