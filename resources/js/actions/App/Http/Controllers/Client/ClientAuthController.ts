import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/client/login',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::create
 * @see app/Http/Controllers/Client/ClientAuthController.php:22
 * @route '/client/login'
 */
createForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

create.form = createForm;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::store
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/client/login',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::store
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::store
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::store
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::store
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::destroy
 * @see app/Http/Controllers/Client/ClientAuthController.php:45
 * @route '/client/logout'
 */
export const destroy = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: destroy.url(options),
    method: 'post',
});

destroy.definition = {
    methods: ['post'],
    url: '/client/logout',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::destroy
 * @see app/Http/Controllers/Client/ClientAuthController.php:45
 * @route '/client/logout'
 */
destroy.url = (options?: RouteQueryOptions) => {
    return destroy.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::destroy
 * @see app/Http/Controllers/Client/ClientAuthController.php:45
 * @route '/client/logout'
 */
destroy.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::destroy
 * @see app/Http/Controllers/Client/ClientAuthController.php:45
 * @route '/client/logout'
 */
const destroyForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::destroy
 * @see app/Http/Controllers/Client/ClientAuthController.php:45
 * @route '/client/logout'
 */
destroyForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(options),
    method: 'post',
});

destroy.form = destroyForm;

const ClientAuthController = { create, store, destroy };

export default ClientAuthController;
