<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes Super Admin (plateforme)
|--------------------------------------------------------------------------
|
| Fichier séparé de routes/web.php par conception (04_SECURITY_AND_PERMISSIONS.md §4) :
| jamais mélangé aux routes applicatives des organisations. Préfixe "admin", guard "platform".
|
| Aucune route n'est encore définie ici : l'interface Super Admin est hors périmètre de cette
| phase (Décision 7 — aucun module métier, aucun écran). Ce fichier établit uniquement la
| séparation structurelle attendue, prête à recevoir les routes de 12_SUPER_ADMIN_AND_PLATFORM_
| MANAGEMENT.md lorsque ce palier (V3+) sera explicitement activé.
|
*/

Route::middleware(['auth:platform'])->prefix('admin')->name('admin.')->group(function () {
    //
});
