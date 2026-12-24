<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mime\MessageConverter;
use Symfony\Component\Mime\Part\DataPart;

/**
 * Remplace le transport SMTP (incident Railway, 2026-12-24) : `smtp-relay.brevo.com:2525`
 * expirait systématiquement après ~61s sur Railway — les hébergeurs cloud bloquent/throttlent
 * très souvent les ports SMTP sortants (25/465/587/2525), même vers un relais légitime comme
 * Brevo, un problème d'infrastructure réseau qu'aucun réglage applicatif ne peut contourner.
 * L'API HTTP de Brevo (`POST /v3/smtp/email`) passe par le port 443 (HTTPS sortant, jamais
 * bloqué) — mêmes e-mails, mêmes templates (`MailMessage`/Blade), transport différent.
 *
 * `MessageConverter::toEmail()` (symfony/mime) convertit le message Symfony générique construit
 * par Laravel en un objet `Email` structuré (corps HTML/texte, pièces jointes), exactement comme
 * les ponts officiels Mailgun/Postmark de Symfony Mailer le font en interne — jamais une
 * ré-implémentation maison de l'extraction MIME.
 */
class BrevoApiTransport extends AbstractTransport
{
    private const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

    public function __construct(private readonly string $apiKey)
    {
        parent::__construct();
    }

    public function __toString(): string
    {
        return 'brevo+api://api.brevo.com';
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $payload = array_filter([
            'sender' => $this->addressPayload($email->getFrom()[0] ?? null),
            'to' => $this->addressListPayload($email->getTo()),
            'cc' => $this->addressListPayload($email->getCc()),
            'bcc' => $this->addressListPayload($email->getBcc()),
            'replyTo' => $this->addressPayload($email->getReplyTo()[0] ?? null),
            'subject' => (string) $email->getSubject(),
            'htmlContent' => $email->getHtmlBody(),
            'textContent' => $email->getTextBody(),
            'attachment' => $this->attachmentsPayload($email),
        ], fn ($value) => $value !== null && $value !== []);

        try {
            $response = Http::withHeaders([
                'api-key' => $this->apiKey,
                'content-type' => 'application/json',
                'accept' => 'application/json',
            ])->timeout(15)->post(self::ENDPOINT, $payload);
        } catch (\Throwable $exception) {
            Log::error('Brevo API mail transport: request failed', [
                'exception' => $exception,
                'to' => $payload['to'] ?? null,
                'subject' => $payload['subject'] ?? null,
            ]);

            throw new TransportException(
                'Could not reach the Brevo email API.',
                previous: $exception,
            );
        }

        if ($response->failed()) {
            Log::error('Brevo API mail transport: rejected by Brevo', [
                'status' => $response->status(),
                'body' => $response->body(),
                'to' => $payload['to'] ?? null,
                'subject' => $payload['subject'] ?? null,
            ]);

            throw new TransportException(
                "Brevo API rejected the email (HTTP {$response->status()}): {$response->body()}",
            );
        }
    }

    /**
     * @return array{email: string, name?: string}|null
     */
    private function addressPayload(?Address $address): ?array
    {
        if ($address === null) {
            return null;
        }

        return array_filter([
            'email' => $address->getAddress(),
            'name' => $address->getName() ?: null,
        ]);
    }

    /**
     * @param  array<int, Address>  $addresses
     * @return array<int, array{email: string, name?: string}>
     */
    private function addressListPayload(array $addresses): array
    {
        return array_values(array_filter(array_map(
            fn (Address $address) => $this->addressPayload($address),
            $addresses,
        )));
    }

    /**
     * @return array<int, array{name: string, content: string}>
     */
    private function attachmentsPayload(Email $email): array
    {
        return array_map(function (DataPart $attachment) {
            $filename = $attachment->getPreparedHeaders()->getHeaderParameter('Content-Disposition', 'filename');

            return [
                'name' => $filename ?? 'attachment',
                'content' => base64_encode($attachment->getBody()),
            ];
        }, $email->getAttachments());
    }
}
