import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/billing',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BillingController::index
 * @see app/Http/Controllers/BillingController.php:29
 * @route '/billing'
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
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
export const success = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: success.url(options),
    method: 'get',
});

success.definition = {
    methods: ['get', 'head'],
    url: '/billing/success',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
success.url = (options?: RouteQueryOptions) => {
    return success.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
success.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: success.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
success.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: success.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
const successForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: success.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
successForm.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: success.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\BillingController::success
 * @see app/Http/Controllers/BillingController.php:117
 * @route '/billing/success'
 */
successForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: success.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

success.form = successForm;

const billing = {
    index: Object.assign(index, index),
    success: Object.assign(success, success),
};

export default billing;
