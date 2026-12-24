<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Portail client (demande du porteur du projet, 2026-12-23) : connexion entièrement séparée de
 * Fortify, qui ne gère que le guard `web` (propriétaire/équipe). `Auth::guard('customer')` ici
 * est le SEUL point d'entrée du guard `customer` — jamais partagé avec `/login`. La résolution
 * de `Customer` par e-mail, malgré son Global Scope tenant fail-closed, est gérée par
 * `App\Auth\CustomerUserProvider` (voir `config/auth.php`), pas ici.
 */
class ClientAuthController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('client/login');
    }

    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('customer')->attempt($credentials, $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => 'Ces identifiants ne correspondent à aucun compte.',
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

        return redirect()->route('client.login');
    }
}
