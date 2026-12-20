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
            Initialize: (options: { token: string }) => void;
            Checkout: {
                open: (options: {
                    items: { priceId: string; quantity: number }[];
                    customData?: Record<string, unknown>;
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

    useEffect(() => {
        if (!clientSideToken || initialized.current) {
            return;
        }

        function initialize() {
            if (sandbox) {
                window.Paddle?.Environment.set('sandbox');
            }

            window.Paddle?.Initialize({ token: clientSideToken as string });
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
    ) {
        if (!isReady || !window.Paddle) {
            return;
        }

        window.Paddle.Checkout.open({
            items: [{ priceId, quantity: 1 }],
            customData,
        });
    }

    return { isReady, openCheckout };
}
