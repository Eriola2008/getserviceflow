import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

/**
 * Paddle.js is loaded dynamically and only when `paddle.ready` (client_side_token + price_id
 * both configured) — never unconditionally, so a ServiceFlow instance with Paddle not yet set up
 * never loads or references the external script at all. `window.Paddle` has no official type
 * package installed here (scaffolding, not a full integration) — kept minimal on purpose.
 */
declare global {
    interface Window {
        Paddle?: {
            Environment: { set: (env: 'sandbox' | 'production') => void };
            Initialize: (options: {
                token: string;
                eventCallback?: (event: {
                    name: string;
                    data?: { transaction_id?: string };
                }) => void;
            }) => void;
            Checkout: {
                open: (options: {
                    items: { priceId: string; quantity: number }[];
                    customData?: Record<string, unknown>;
                    settings?: {
                        displayMode?: 'overlay' | 'inline';
                        theme?: 'light' | 'dark';
                        locale?: string;
                    };
                }) => void;
            };
        };
    }
}

const PADDLE_SCRIPT_URL = 'https://cdn.paddle.com/paddle/v2/paddle.js';

export function usePaddleCheckout(
    clientSideToken: string | null,
    sandbox: boolean,
) {
    const [isReady, setIsReady] = useState(false);
    const initialized = useRef(false);
    // Set on every `openCheckout()` call, read once by the `eventCallback` below when
    // `checkout.completed` fires — `Paddle.Initialize()` only runs once, so it cannot close over
    // a value that changes per checkout attempt directly; a ref is the stable bridge between them.
    const successUrlRef = useRef<string | undefined>(undefined);

    useEffect(() => {
        if (!clientSideToken || initialized.current) {
            return;
        }

        function initialize() {
            if (sandbox) {
                window.Paddle?.Environment.set('sandbox');
            }

            window.Paddle?.Initialize({
                token: clientSideToken as string,
                // Never trust a client-side "it worked" signal alone to claim a plan is active —
                // but Paddle DOES document this event/field (`checkout.completed` ->
                // `data.transaction_id`, see developer.paddle.com/paddle-js/events/checkout-completed)
                // as the reliable way to learn which transaction just completed, so our own
                // server (`BillingController::success`) can verify it directly against Paddle's
                // API before applying anything. Needed in local dev, where Paddle cannot deliver
                // a webhook to `127.0.0.1` at all — without this, the billing page would never
                // reflect a successful sandbox payment.
                eventCallback: (event) => {
                    if (event.name !== 'checkout.completed') {
                        return;
                    }

                    const transactionId = event.data?.transaction_id;
                    const successUrl = successUrlRef.current;

                    if (!transactionId || !successUrl) {
                        return;
                    }

                    const separator = successUrl.includes('?') ? '&' : '?';

                    router.visit(
                        `${successUrl}${separator}_ptxn=${encodeURIComponent(transactionId)}`,
                    );
                },
            });
            initialized.current = true;
            setIsReady(true);
        }

        if (window.Paddle) {
            initialize();

            return;
        }

        const script = document.createElement('script');
        script.src = PADDLE_SCRIPT_URL;
        script.async = true;
        script.onload = initialize;
        document.head.appendChild(script);
    }, [clientSideToken, sandbox]);

    function openCheckout(
        priceId: string,
        customData?: Record<string, unknown>,
        successUrl?: string,
    ) {
        if (!isReady || !window.Paddle) {
            return;
        }

        successUrlRef.current = successUrl;

        window.Paddle.Checkout.open({
            items: [{ priceId, quantity: 1 }],
            customData,
            settings: {
                displayMode: 'overlay',
                theme: 'light',
                // ServiceFlow is English-only end to end — never let the hosted Paddle checkout
                // fall back to the visitor's browser locale (which would show it in French for a
                // French browser, the exact leak this decision eliminates everywhere else).
                locale: 'en',
            },
        });
    }

    return { isReady, openCheckout };
}
