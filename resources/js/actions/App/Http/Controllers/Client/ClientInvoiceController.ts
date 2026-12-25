import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/client/invoices',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::index
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:15
 * @route '/client/invoices'
 */
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

index.form = indexForm;

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
export const downloadPdf = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: downloadPdf.url(args, options),
    method: 'get',
});

downloadPdf.definition = {
    methods: ['get', 'head'],
    url: '/client/invoices/{invoice}/pdf',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
downloadPdf.url = (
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
        downloadPdf.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
downloadPdf.get = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: downloadPdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
downloadPdf.head = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: downloadPdf.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
const downloadPdfForm = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: downloadPdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
downloadPdfForm.get = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: downloadPdf.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientInvoiceController::downloadPdf
 * @see app/Http/Controllers/Client/ClientInvoiceController.php:54
 * @route '/client/invoices/{invoice}/pdf'
 */
downloadPdfForm.head = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: downloadPdf.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

downloadPdf.form = downloadPdfForm;

const ClientInvoiceController = { index, downloadPdf };

export default ClientInvoiceController;
