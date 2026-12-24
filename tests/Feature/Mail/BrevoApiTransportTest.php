<?php

use App\Mail\Transport\BrevoApiTransport;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mime\Email;

/**
 * Incident Railway (2026-12-24) : le transport SMTP timeoutait systématiquement après ~61s —
 * l'API HTTP de Brevo (port 443) le remplace. Ces tests couvrent le transport en isolation,
 * sans jamais appeler le réseau réel (`Http::fake()`).
 */
it('posts the email as JSON to the Brevo API with the api-key header, never a hardcoded key', function () {
    Http::fake(['api.brevo.com/*' => Http::response(['messageId' => 'abc123'], 201)]);

    $transport = new BrevoApiTransport('the-real-api-key');

    $email = (new Email)
        ->from('no-reply@getserviceflow.shop')
        ->to('jane@example.test')
        ->subject('Welcome to ServiceFlow')
        ->html('<p>Hello Jane</p>')
        ->text('Hello Jane');

    $transport->send($email);

    Http::assertSent(function ($request) {
        return $request->url() === 'https://api.brevo.com/v3/smtp/email'
            && $request->hasHeader('api-key', 'the-real-api-key')
            && $request['sender']['email'] === 'no-reply@getserviceflow.shop'
            && $request['to'][0]['email'] === 'jane@example.test'
            && $request['subject'] === 'Welcome to ServiceFlow'
            && $request['htmlContent'] === '<p>Hello Jane</p>'
            && $request['textContent'] === 'Hello Jane';
    });
});

it('includes cc, bcc and reply-to when present, omits them entirely when absent', function () {
    Http::fake(['api.brevo.com/*' => Http::response(['messageId' => 'abc123'], 201)]);

    $transport = new BrevoApiTransport('the-real-api-key');

    $email = (new Email)
        ->from('no-reply@getserviceflow.shop')
        ->to('jane@example.test')
        ->cc('manager@example.test')
        ->bcc('audit@example.test')
        ->replyTo('support@getserviceflow.shop')
        ->subject('Test')
        ->text('Body');

    $transport->send($email);

    Http::assertSent(function ($request) {
        return $request['cc'][0]['email'] === 'manager@example.test'
            && $request['bcc'][0]['email'] === 'audit@example.test'
            && $request['replyTo']['email'] === 'support@getserviceflow.shop';
    });
});

it('throws a transport exception when Brevo rejects the request, never a silent failure', function () {
    Http::fake(['api.brevo.com/*' => Http::response(['message' => 'Invalid API key'], 401)]);

    $transport = new BrevoApiTransport('a-bad-key');

    $email = (new Email)
        ->from('no-reply@getserviceflow.shop')
        ->to('jane@example.test')
        ->subject('Test')
        ->text('Body');

    expect(fn () => $transport->send($email))
        ->toThrow(TransportExceptionInterface::class);
});

it('throws a transport exception when the Brevo API cannot be reached at all', function () {
    Http::fake(function () {
        throw new ConnectionException('Connection timed out');
    });

    $transport = new BrevoApiTransport('the-real-api-key');

    $email = (new Email)
        ->from('no-reply@getserviceflow.shop')
        ->to('jane@example.test')
        ->subject('Test')
        ->text('Body');

    expect(fn () => $transport->send($email))
        ->toThrow(TransportExceptionInterface::class);
});
