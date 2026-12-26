<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : connexion entièrement séparée de
 * Fortify, qui ne gère que le guard `web` (propriétaire/équipe). `Auth::guard('customer')` ici
 * est le SEUL point d'entrée du guard `customer`. La résolution de `Customer` par e-mail, malgré
 * son Global Scope tenant fail-closed, est gérée par `App\Auth\CustomerUserProvider` (voir
 * `config/auth.php`), pas ici.
 *
 * Lien de connexion unique (retour terrain, 2026-12-26) : `/client/login` n'affiche plus sa
 * propre page — un client ne doit plus jamais voir ni utiliser un lien distinct de `/login`
 * (page unique, voir `resources/js/pages/auth/login.tsx`, qui réessaie ce guard-ci en silence si
 * le guard `web` échoue). Cette route et `store()` ci-dessous restent néanmoins en place : c'est
 * exactement ce que `/login` appelle en coulisses, et les anciens e-mails d'invitation/liens déjà
 * envoyés avec `/client/login` continuent de fonctionner (redirigés, jamais cassés).
 */
class ClientAuthController extends Controller
{
    public function create(): RedirectResponse
    {
        return redirect()->route('login');
    }

    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('customer')->attempt($credentials, $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => __('These credentials do not match our records.'),
            ]);
        }

        $request->session()->regenerate();

        return redirect()->intended(route('client.dashboard'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('customer')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
