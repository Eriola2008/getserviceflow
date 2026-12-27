import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/collections',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CashCollectionController::index
 * @see app/Http/Controllers/CashCollectionController.php:27
 * @route '/collections'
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
 * @see \App\Http\Controllers\CashCollectionController::declare
 * @see app/Http/Controllers/CashCollectionController.php:59
 * @route '/collections/{invoice}/declare-cash-received'
 */
export const declare = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declare.url(args, options),
    method: 'post',
});

declare.definition = {
    methods: ['post'],
    url: '/collections/{invoice}/declare-cash-received',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CashCollectionController::declare
 * @see app/Http/Controllers/CashCollectionController.php:59
 * @route '/collections/{invoice}/declare-cash-received'
 */
declare.url = (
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
        declare.definition.url
            .replace('{invoice}', parsedArgs.invoice.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CashCollectionController::declare
 * @see app/Http/Controllers/CashCollectionController.php:59
 * @route '/collections/{invoice}/declare-cash-received'
 */
declare.post = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declare.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CashCollectionController::declare
 * @see app/Http/Controllers/CashCollectionController.php:59
 * @route '/collections/{invoice}/declare-cash-received'
 */
const declareForm = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declare.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CashCollectionController::declare
 * @see app/Http/Controllers/CashCollectionController.php:59
 * @route '/collections/{invoice}/declare-cash-received'
 */
declareForm.post = (
    args:
        | { invoice: string | number }
        | [invoice: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declare.url(args, options),
    method: 'post',
});

declare.form = declareForm;

const collections = {
    index: Object.assign(index, index),
    declare: Object.assign(declare, declare),
};

export default collections;
