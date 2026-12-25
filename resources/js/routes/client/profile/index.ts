import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/client/profile',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::edit
 * @see app/Http/Controllers/Client/ClientProfileController.php:16
 * @route '/client/profile'
 */
editForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

edit.form = editForm;

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::update
 * @see app/Http/Controllers/Client/ClientProfileController.php:30
 * @route '/client/profile'
 */
export const update = (
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/client/profile',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::update
 * @see app/Http/Controllers/Client/ClientProfileController.php:30
 * @route '/client/profile'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::update
 * @see app/Http/Controllers/Client/ClientProfileController.php:30
 * @route '/client/profile'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::update
 * @see app/Http/Controllers/Client/ClientProfileController.php:30
 * @route '/client/profile'
 */
const updateForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::update
 * @see app/Http/Controllers/Client/ClientProfileController.php:30
 * @route '/client/profile'
 */
updateForm.patch = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::password
 * @see app/Http/Controllers/Client/ClientProfileController.php:53
 * @route '/client/profile/password'
 */
export const password = (
    options?: RouteQueryOptions,
): RouteDefinition<'put'> => ({
    url: password.url(options),
    method: 'put',
});

password.definition = {
    methods: ['put'],
    url: '/client/profile/password',
} satisfies RouteDefinition<['put']>;

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::password
 * @see app/Http/Controllers/Client/ClientProfileController.php:53
 * @route '/client/profile/password'
 */
password.url = (options?: RouteQueryOptions) => {
    return password.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::password
 * @see app/Http/Controllers/Client/ClientProfileController.php:53
 * @route '/client/profile/password'
 */
password.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: password.url(options),
    method: 'put',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::password
 * @see app/Http/Controllers/Client/ClientProfileController.php:53
 * @route '/client/profile/password'
 */
const passwordForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: password.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientProfileController::password
 * @see app/Http/Controllers/Client/ClientProfileController.php:53
 * @route '/client/profile/password'
 */
passwordForm.put = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: password.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

password.form = passwordForm;

const profile = {
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    password: Object.assign(password, password),
};

export default profile;
