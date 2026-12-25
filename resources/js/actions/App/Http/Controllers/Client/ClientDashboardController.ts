import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/client',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::index
 * @see app/Http/Controllers/Client/ClientDashboardController.php:20
 * @route '/client'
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

const ClientDashboardController = { index };

export default ClientDashboardController;
