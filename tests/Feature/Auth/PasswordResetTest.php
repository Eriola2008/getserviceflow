<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::resetPasswords());
    }

    public function test_reset_password_link_screen_can_be_rendered()
    {
        $response = $this->get(route('password.request'));

        $response->assertOk();
    }

    public function test_reset_password_link_can_be_requested()
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_reset_password_screen_can_be_rendered()
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) {
            $response = $this->get(route('password.reset', $notification->token));

            $response->assertOk();

            return true;
        });
    }

    public function test_password_can_be_reset_with_valid_token()
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $response = $this->post(route('password.update'), [
                'token' => $notification->token,
                'email' => $user->email,
                'password' => 'password',
                'password_confirmation' => 'password',
            ]);

            $response
                ->assertSessionHasNoErrors()
                ->assertRedirect(route('login'));

            return true;
        });
    }

    public function test_password_cannot_be_reset_with_invalid_token(): void
    {
        $user = User::factory()->create();

        $response = $this->post(route('password.update'), [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ]);

        $response->assertSessionHasErrors('email');
    }

    /**
     * Incident Railway (2026-12-24) : un échec de transport mail (SMTP qui expire, API Brevo en
     * panne, etc.) doit renvoyer un message propre sur le formulaire — jamais la 500 brute
     * observée en production. `Notification::fake()` bypasserait le transport entièrement (donc
     * ce test, volontairement, ne l'utilise PAS) : un transport qui échoue TOUJOURS est
     * enregistré ici pour forcer un vrai échec d'envoi.
     */
    public function test_a_mail_transport_failure_returns_a_clean_error_instead_of_a_raw_500(): void
    {
        Mail::extend('always-failing', fn () => new class extends AbstractTransport
        {
            public function __toString(): string
            {
                return 'always-failing';
            }

            protected function doSend(SentMessage $message): void
            {
                throw new TransportException('Simulated transport outage.');
            }
        });

        config([
            'mail.mailers.always-failing' => ['transport' => 'always-failing'],
            'mail.default' => 'always-failing',
        ]);

        $user = User::factory()->create();

        $response = $this->post(route('password.email'), ['email' => $user->email]);

        $response->assertSessionHasErrors('email');
        $this->assertStringContainsString(
            'try again in a moment',
            session('errors')->get('email')[0],
        );
    }
}
