import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/organization/new',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationCreationController::create
 * @see app/Http/Controllers/OrganizationCreationController.php:17
 * @route '/organization/new'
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
 * @see \App\Http\Controllers\OrganizationCreationController::store
 * @see app/Http/Controllers/OrganizationCreationController.php:22
 * @route '/organization/new'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/organization/new',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\OrganizationCreationController::store
 * @see app/Http/Controllers/OrganizationCreationController.php:22
 * @route '/organization/new'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationCreationController::store
 * @see app/Http/Controllers/OrganizationCreationController.php:22
 * @route '/organization/new'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationCreationController::store
 * @see app/Http/Controllers/OrganizationCreationController.php:22
 * @route '/organization/new'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationCreationController::store
 * @see app/Http/Controllers/OrganizationCreationController.php:22
 * @route '/organization/new'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

const OrganizationCreationController = { create, store };

export default OrganizationCreationController;
