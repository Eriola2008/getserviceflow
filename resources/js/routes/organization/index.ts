import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../wayfinder';
import plan from './plan';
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

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/organization',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
 */
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
 */
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationController::edit
 * @see app/Http/Controllers/OrganizationController.php:15
 * @route '/organization'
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
 * @see \App\Http\Controllers\OrganizationController::update
 * @see app/Http/Controllers/OrganizationController.php:37
 * @route '/organization'
 */
export const update = (
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/organization',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\OrganizationController::update
 * @see app/Http/Controllers/OrganizationController.php:37
 * @route '/organization'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationController::update
 * @see app/Http/Controllers/OrganizationController.php:37
 * @route '/organization'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\OrganizationController::update
 * @see app/Http/Controllers/OrganizationController.php:37
 * @route '/organization'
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
 * @see \App\Http\Controllers\OrganizationController::update
 * @see app/Http/Controllers/OrganizationController.php:37
 * @route '/organization'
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
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
export const collaborators = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: collaborators.url(options),
    method: 'get',
});

collaborators.definition = {
    methods: ['get', 'head'],
    url: '/organization/collaborators',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
collaborators.url = (options?: RouteQueryOptions) => {
    return collaborators.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
collaborators.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: collaborators.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
collaborators.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: collaborators.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
const collaboratorsForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: collaborators.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
collaboratorsForm.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: collaborators.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::collaborators
 * @see app/Http/Controllers/OrganizationMemberController.php:25
 * @route '/organization/collaborators'
 */
collaboratorsForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: collaborators.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

collaborators.form = collaboratorsForm;

const organization = {
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    plan: Object.assign(plan, plan),
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    collaborators: Object.assign(collaborators, collaborators),
};

export default organization;
