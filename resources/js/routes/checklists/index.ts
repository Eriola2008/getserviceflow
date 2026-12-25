import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/checklists',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::index
 * @see app/Http/Controllers/ChecklistController.php:21
 * @route '/checklists'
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
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/checklists/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::create
 * @see app/Http/Controllers/ChecklistController.php:52
 * @route '/checklists/create'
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
 * @see \App\Http\Controllers\ChecklistController::store
 * @see app/Http/Controllers/ChecklistController.php:61
 * @route '/checklists'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/checklists',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ChecklistController::store
 * @see app/Http/Controllers/ChecklistController.php:61
 * @route '/checklists'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ChecklistController::store
 * @see app/Http/Controllers/ChecklistController.php:61
 * @route '/checklists'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ChecklistController::store
 * @see app/Http/Controllers/ChecklistController.php:61
 * @route '/checklists'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ChecklistController::store
 * @see app/Http/Controllers/ChecklistController.php:61
 * @route '/checklists'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
export const edit = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/checklists/{checklist}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
edit.url = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { checklist: args };
    }

    if (Array.isArray(args)) {
        args = {
            checklist: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        checklist: args.checklist,
    };

    return (
        edit.definition.url
            .replace('{checklist}', parsedArgs.checklist.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
edit.get = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
edit.head = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
const editForm = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
editForm.get = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ChecklistController::edit
 * @see app/Http/Controllers/ChecklistController.php:74
 * @route '/checklists/{checklist}/edit'
 */
editForm.head = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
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
 * @see \App\Http\Controllers\ChecklistController::update
 * @see app/Http/Controllers/ChecklistController.php:93
 * @route '/checklists/{checklist}'
 */
export const update = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/checklists/{checklist}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\ChecklistController::update
 * @see app/Http/Controllers/ChecklistController.php:93
 * @route '/checklists/{checklist}'
 */
update.url = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { checklist: args };
    }

    if (Array.isArray(args)) {
        args = {
            checklist: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        checklist: args.checklist,
    };

    return (
        update.definition.url
            .replace('{checklist}', parsedArgs.checklist.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ChecklistController::update
 * @see app/Http/Controllers/ChecklistController.php:93
 * @route '/checklists/{checklist}'
 */
update.patch = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\ChecklistController::update
 * @see app/Http/Controllers/ChecklistController.php:93
 * @route '/checklists/{checklist}'
 */
const updateForm = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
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
 * @see \App\Http\Controllers\ChecklistController::update
 * @see app/Http/Controllers/ChecklistController.php:93
 * @route '/checklists/{checklist}'
 */
updateForm.patch = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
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
 * @see \App\Http\Controllers\ChecklistController::deactivate
 * @see app/Http/Controllers/ChecklistController.php:106
 * @route '/checklists/{checklist}/deactivate'
 */
export const deactivate = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: deactivate.url(args, options),
    method: 'post',
});

deactivate.definition = {
    methods: ['post'],
    url: '/checklists/{checklist}/deactivate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ChecklistController::deactivate
 * @see app/Http/Controllers/ChecklistController.php:106
 * @route '/checklists/{checklist}/deactivate'
 */
deactivate.url = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { checklist: args };
    }

    if (Array.isArray(args)) {
        args = {
            checklist: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        checklist: args.checklist,
    };

    return (
        deactivate.definition.url
            .replace('{checklist}', parsedArgs.checklist.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ChecklistController::deactivate
 * @see app/Http/Controllers/ChecklistController.php:106
 * @route '/checklists/{checklist}/deactivate'
 */
deactivate.post = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: deactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ChecklistController::deactivate
 * @see app/Http/Controllers/ChecklistController.php:106
 * @route '/checklists/{checklist}/deactivate'
 */
const deactivateForm = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: deactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ChecklistController::deactivate
 * @see app/Http/Controllers/ChecklistController.php:106
 * @route '/checklists/{checklist}/deactivate'
 */
deactivateForm.post = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: deactivate.url(args, options),
    method: 'post',
});

deactivate.form = deactivateForm;

/**
 * @see \App\Http\Controllers\ChecklistController::reactivate
 * @see app/Http/Controllers/ChecklistController.php:119
 * @route '/checklists/{checklist}/reactivate'
 */
export const reactivate = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reactivate.url(args, options),
    method: 'post',
});

reactivate.definition = {
    methods: ['post'],
    url: '/checklists/{checklist}/reactivate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ChecklistController::reactivate
 * @see app/Http/Controllers/ChecklistController.php:119
 * @route '/checklists/{checklist}/reactivate'
 */
reactivate.url = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { checklist: args };
    }

    if (Array.isArray(args)) {
        args = {
            checklist: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        checklist: args.checklist,
    };

    return (
        reactivate.definition.url
            .replace('{checklist}', parsedArgs.checklist.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ChecklistController::reactivate
 * @see app/Http/Controllers/ChecklistController.php:119
 * @route '/checklists/{checklist}/reactivate'
 */
reactivate.post = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ChecklistController::reactivate
 * @see app/Http/Controllers/ChecklistController.php:119
 * @route '/checklists/{checklist}/reactivate'
 */
const reactivateForm = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ChecklistController::reactivate
 * @see app/Http/Controllers/ChecklistController.php:119
 * @route '/checklists/{checklist}/reactivate'
 */
reactivateForm.post = (
    args:
        | { checklist: string | number }
        | [checklist: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reactivate.url(args, options),
    method: 'post',
});

reactivate.form = reactivateForm;

const checklists = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    deactivate: Object.assign(deactivate, deactivate),
    reactivate: Object.assign(reactivate, reactivate),
};

export default checklists;
