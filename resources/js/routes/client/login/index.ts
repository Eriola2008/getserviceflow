import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../wayfinder';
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

const login = {
    store: Object.assign(store, store),
};

export default login;
