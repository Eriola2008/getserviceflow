import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientPaymentProofController::store
 * @see app/Http/Controllers/Client/ClientPaymentProofController.php:22
 * @route '/client/invoices/{invoice}/payment-proofs'
 */
export const store = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/client/invoices/{invoice}/payment-proofs',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientPaymentProofController::store
 * @see app/Http/Controllers/Client/ClientPaymentProofController.php:22
 * @route '/client/invoices/{invoice}/payment-proofs'
 */
store.url = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { invoice: args };
    }

    if (Array.isArray(args)) {
        args = {
            invoice: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        invoice: args.invoice,
    };

    return (
        store.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientPaymentProofController::store
 * @see app/Http/Controllers/Client/ClientPaymentProofController.php:22
 * @route '/client/invoices/{invoice}/payment-proofs'
 */
store.post = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientPaymentProofController::store
 * @see app/Http/Controllers/Client/ClientPaymentProofController.php:22
 * @route '/client/invoices/{invoice}/payment-proofs'
 */
const storeForm = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientPaymentProofController::store
 * @see app/Http/Controllers/Client/ClientPaymentProofController.php:22
 * @route '/client/invoices/{invoice}/payment-proofs'
 */
storeForm.post = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

const paymentProofs = {
    store: Object.assign(store, store),
};

export default paymentProofs;
