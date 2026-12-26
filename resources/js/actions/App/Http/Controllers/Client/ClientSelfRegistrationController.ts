import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientSelfRegistrationController::store
 * @see app/Http/Controllers/Client/ClientSelfRegistrationController.php:64
 * @route '/client/register'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/client/register',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientSelfRegistrationController::store
 * @see app/Http/Controllers/Client/ClientSelfRegistrationController.php:64
 * @route '/client/register'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientSelfRegistrationController::store
 * @see app/Http/Controllers/Client/ClientSelfRegistrationController.php:64
 * @route '/client/register'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientSelfRegistrationController::store
 * @see app/Http/Controllers/Client/ClientSelfRegistrationController.php:64
 * @route '/client/register'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientSelfRegistrationController::store
 * @see app/Http/Controllers/Client/ClientSelfRegistrationController.php:64
 * @route '/client/register'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

const ClientSelfRegistrationController = { store };

export default ClientSelfRegistrationController;
