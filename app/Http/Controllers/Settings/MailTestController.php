<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Notifications\TestEmailNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Même restriction que `BillingController` (`Gate::allows('manage-organization')`, owner
 * uniquement) : la configuration d'envoi d'e-mails est une décision d'infrastructure, jamais
 * manager/employee. N'expose jamais `MAIL_USERNAME`/`MAIL_PASSWORD` au frontend — seulement le
 * driver (`log`/`smtp`/...) et l'hôte SMTP, utiles pour diagnostiquer sans jamais révéler de secret.
 */
class MailTestController extends Controller
{
    public function edit(Request $request): Response
    {
        abort_unless(Gate::allows('manage-organization'), 403);

        return Inertia::render('settings/mail-test', [
            'mailer' => config('mail.default'),
            'host' => config('mail.default') === 'smtp' ? config('mail.mailers.smtp.host') : null,
            'fromAddress' => config('mail.from.address'),
            'defaultTestEmail' => $request->user()->email,
        ]);
    }

    public function send(Request $request): RedirectResponse
    {
        abort_unless(Gate::allows('manage-organization'), 403);

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $mailer = (string) config('mail.default');
        $host = $mailer === 'smtp' ? config('mail.mailers.smtp.host') : null;

        try {
            Notification::route('mail', $validated['email'])
                ->notify(new TestEmailNotification($mailer, $host));
        } catch (\Throwable $exception) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "Envoi impossible : {$exception->getMessage()}",
            ]);

            return to_route('settings.mail-test.edit');
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "E-mail de test accepté par l'expéditeur {$mailer} pour {$validated['email']} — vérifiez cette boîte de réception (et son dossier spam).",
        ]);

        return to_route('settings.mail-test.edit');
    }
}
