import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/services',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::index
 * @see app/Http/Controllers/ServiceController.php:21
 * @route '/services'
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
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/services/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::create
 * @see app/Http/Controllers/ServiceController.php:65
 * @route '/services/create'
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
 * @see \App\Http\Controllers\ServiceController::store
 * @see app/Http/Controllers/ServiceController.php:75
 * @route '/services'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/services',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ServiceController::store
 * @see app/Http/Controllers/ServiceController.php:75
 * @route '/services'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ServiceController::store
 * @see app/Http/Controllers/ServiceController.php:75
 * @route '/services'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::store
 * @see app/Http/Controllers/ServiceController.php:75
 * @route '/services'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::store
 * @see app/Http/Controllers/ServiceController.php:75
 * @route '/services'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
export const edit = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/services/{service}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
edit.url = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { service: args };
    }

    if (Array.isArray(args)) {
        args = {
            service: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        service: args.service,
    };

    return (
        edit.definition.url
            .replace('{service}', parsedArgs.service.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
edit.get = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
edit.head = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
const editForm = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
editForm.get = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ServiceController::edit
 * @see app/Http/Controllers/ServiceController.php:89
 * @route '/services/{service}/edit'
 */
editForm.head = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

edit.form = editForm;

/**
 * @see \App\Http\Controllers\ServiceController::update
 * @see app/Http/Controllers/ServiceController.php:104
 * @route '/services/{service}'
 */
export const update = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/services/{service}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\ServiceController::update
 * @see app/Http/Controllers/ServiceController.php:104
 * @route '/services/{service}'
 */
update.url = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { service: args };
    }

    if (Array.isArray(args)) {
        args = {
            service: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        service: args.service,
    };

    return (
        update.definition.url
            .replace('{service}', parsedArgs.service.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ServiceController::update
 * @see app/Http/Controllers/ServiceController.php:104
 * @route '/services/{service}'
 */
update.patch = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\ServiceController::update
 * @see app/Http/Controllers/ServiceController.php:104
 * @route '/services/{service}'
 */
const updateForm = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::update
 * @see app/Http/Controllers/ServiceController.php:104
 * @route '/services/{service}'
 */
updateForm.patch = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

update.form = updateForm;

/**
 * @see \App\Http\Controllers\ServiceController::deactivate
 * @see app/Http/Controllers/ServiceController.php:117
 * @route '/services/{service}/deactivate'
 */
export const deactivate = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: deactivate.url(args, options),
    method: 'post',
});

deactivate.definition = {
    methods: ['post'],
    url: '/services/{service}/deactivate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ServiceController::deactivate
 * @see app/Http/Controllers/ServiceController.php:117
 * @route '/services/{service}/deactivate'
 */
deactivate.url = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { service: args };
    }

    if (Array.isArray(args)) {
        args = {
            service: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        service: args.service,
    };

    return (
        deactivate.definition.url
            .replace('{service}', parsedArgs.service.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ServiceController::deactivate
 * @see app/Http/Controllers/ServiceController.php:117
 * @route '/services/{service}/deactivate'
 */
deactivate.post = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: deactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::deactivate
 * @see app/Http/Controllers/ServiceController.php:117
 * @route '/services/{service}/deactivate'
 */
const deactivateForm = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: deactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::deactivate
 * @see app/Http/Controllers/ServiceController.php:117
 * @route '/services/{service}/deactivate'
 */
deactivateForm.post = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: deactivate.url(args, options),
    method: 'post',
});

deactivate.form = deactivateForm;

/**
 * @see \App\Http\Controllers\ServiceController::reactivate
 * @see app/Http/Controllers/ServiceController.php:130
 * @route '/services/{service}/reactivate'
 */
export const reactivate = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reactivate.url(args, options),
    method: 'post',
});

reactivate.definition = {
    methods: ['post'],
    url: '/services/{service}/reactivate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ServiceController::reactivate
 * @see app/Http/Controllers/ServiceController.php:130
 * @route '/services/{service}/reactivate'
 */
reactivate.url = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { service: args };
    }

    if (Array.isArray(args)) {
        args = {
            service: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        service: args.service,
    };

    return (
        reactivate.definition.url
            .replace('{service}', parsedArgs.service.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ServiceController::reactivate
 * @see app/Http/Controllers/ServiceController.php:130
 * @route '/services/{service}/reactivate'
 */
reactivate.post = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::reactivate
 * @see app/Http/Controllers/ServiceController.php:130
 * @route '/services/{service}/reactivate'
 */
const reactivateForm = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ServiceController::reactivate
 * @see app/Http/Controllers/ServiceController.php:130
 * @route '/services/{service}/reactivate'
 */
reactivateForm.post = (
    args:
        | { service: string | number }
        | [service: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reactivate.url(args, options),
    method: 'post',
});

reactivate.form = reactivateForm;

const services = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    deactivate: Object.assign(deactivate, deactivate),
    reactivate: Object.assign(reactivate, reactivate),
};

export default services;
