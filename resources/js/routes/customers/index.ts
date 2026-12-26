import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/customers',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::index
 * @see app/Http/Controllers/CustomerController.php:26
 * @route '/customers'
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
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/customers/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::create
 * @see app/Http/Controllers/CustomerController.php:75
 * @route '/customers/create'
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
 * @see \App\Http\Controllers\CustomerController::store
 * @see app/Http/Controllers/CustomerController.php:82
 * @route '/customers'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/customers',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CustomerController::store
 * @see app/Http/Controllers/CustomerController.php:82
 * @route '/customers'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\CustomerController::store
 * @see app/Http/Controllers/CustomerController.php:82
 * @route '/customers'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::store
 * @see app/Http/Controllers/CustomerController.php:82
 * @route '/customers'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::store
 * @see app/Http/Controllers/CustomerController.php:82
 * @route '/customers'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
export const edit = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/customers/{customer}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
edit.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        edit.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
edit.get = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
edit.head = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
const editForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
editForm.get = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\CustomerController::edit
 * @see app/Http/Controllers/CustomerController.php:116
 * @route '/customers/{customer}/edit'
 */
editForm.head = (
    args:
        | { customer: string | number }
        | [customer: string | number]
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
 * @see \App\Http\Controllers\CustomerController::update
 * @see app/Http/Controllers/CustomerController.php:134
 * @route '/customers/{customer}'
 */
export const update = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/customers/{customer}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\CustomerController::update
 * @see app/Http/Controllers/CustomerController.php:134
 * @route '/customers/{customer}'
 */
update.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        update.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::update
 * @see app/Http/Controllers/CustomerController.php:134
 * @route '/customers/{customer}'
 */
update.patch = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\CustomerController::update
 * @see app/Http/Controllers/CustomerController.php:134
 * @route '/customers/{customer}'
 */
const updateForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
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
 * @see \App\Http\Controllers\CustomerController::update
 * @see app/Http/Controllers/CustomerController.php:134
 * @route '/customers/{customer}'
 */
updateForm.patch = (
    args:
        | { customer: string | number }
        | [customer: string | number]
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
 * @see \App\Http\Controllers\CustomerController::archive
 * @see app/Http/Controllers/CustomerController.php:159
 * @route '/customers/{customer}/archive'
 */
export const archive = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: archive.url(args, options),
    method: 'post',
});

archive.definition = {
    methods: ['post'],
    url: '/customers/{customer}/archive',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CustomerController::archive
 * @see app/Http/Controllers/CustomerController.php:159
 * @route '/customers/{customer}/archive'
 */
archive.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        archive.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::archive
 * @see app/Http/Controllers/CustomerController.php:159
 * @route '/customers/{customer}/archive'
 */
archive.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: archive.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::archive
 * @see app/Http/Controllers/CustomerController.php:159
 * @route '/customers/{customer}/archive'
 */
const archiveForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: archive.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::archive
 * @see app/Http/Controllers/CustomerController.php:159
 * @route '/customers/{customer}/archive'
 */
archiveForm.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: archive.url(args, options),
    method: 'post',
});

archive.form = archiveForm;

/**
 * @see \App\Http\Controllers\CustomerController::restore
 * @see app/Http/Controllers/CustomerController.php:172
 * @route '/customers/{customer}/restore'
 */
export const restore = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
});

restore.definition = {
    methods: ['post'],
    url: '/customers/{customer}/restore',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CustomerController::restore
 * @see app/Http/Controllers/CustomerController.php:172
 * @route '/customers/{customer}/restore'
 */
restore.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        restore.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::restore
 * @see app/Http/Controllers/CustomerController.php:172
 * @route '/customers/{customer}/restore'
 */
restore.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::restore
 * @see app/Http/Controllers/CustomerController.php:172
 * @route '/customers/{customer}/restore'
 */
const restoreForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::restore
 * @see app/Http/Controllers/CustomerController.php:172
 * @route '/customers/{customer}/restore'
 */
restoreForm.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
});

restore.form = restoreForm;

/**
 * @see \App\Http\Controllers\CustomerController::resendInvitation
 * @see app/Http/Controllers/CustomerController.php:185
 * @route '/customers/{customer}/resend-invitation'
 */
export const resendInvitation = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resendInvitation.url(args, options),
    method: 'post',
});

resendInvitation.definition = {
    methods: ['post'],
    url: '/customers/{customer}/resend-invitation',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CustomerController::resendInvitation
 * @see app/Http/Controllers/CustomerController.php:185
 * @route '/customers/{customer}/resend-invitation'
 */
resendInvitation.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        resendInvitation.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::resendInvitation
 * @see app/Http/Controllers/CustomerController.php:185
 * @route '/customers/{customer}/resend-invitation'
 */
resendInvitation.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resendInvitation.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::resendInvitation
 * @see app/Http/Controllers/CustomerController.php:185
 * @route '/customers/{customer}/resend-invitation'
 */
const resendInvitationForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resendInvitation.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::resendInvitation
 * @see app/Http/Controllers/CustomerController.php:185
 * @route '/customers/{customer}/resend-invitation'
 */
resendInvitationForm.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resendInvitation.url(args, options),
    method: 'post',
});

resendInvitation.form = resendInvitationForm;

/**
 * @see \App\Http\Controllers\CustomerController::acceptJoinRequest
 * @see app/Http/Controllers/CustomerController.php:204
 * @route '/customers/{customer}/accept-join-request'
 */
export const acceptJoinRequest = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: acceptJoinRequest.url(args, options),
    method: 'post',
});

acceptJoinRequest.definition = {
    methods: ['post'],
    url: '/customers/{customer}/accept-join-request',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CustomerController::acceptJoinRequest
 * @see app/Http/Controllers/CustomerController.php:204
 * @route '/customers/{customer}/accept-join-request'
 */
acceptJoinRequest.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        acceptJoinRequest.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::acceptJoinRequest
 * @see app/Http/Controllers/CustomerController.php:204
 * @route '/customers/{customer}/accept-join-request'
 */
acceptJoinRequest.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: acceptJoinRequest.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::acceptJoinRequest
 * @see app/Http/Controllers/CustomerController.php:204
 * @route '/customers/{customer}/accept-join-request'
 */
const acceptJoinRequestForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: acceptJoinRequest.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::acceptJoinRequest
 * @see app/Http/Controllers/CustomerController.php:204
 * @route '/customers/{customer}/accept-join-request'
 */
acceptJoinRequestForm.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: acceptJoinRequest.url(args, options),
    method: 'post',
});

acceptJoinRequest.form = acceptJoinRequestForm;

/**
 * @see \App\Http\Controllers\CustomerController::declineJoinRequest
 * @see app/Http/Controllers/CustomerController.php:229
 * @route '/customers/{customer}/decline-join-request'
 */
export const declineJoinRequest = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declineJoinRequest.url(args, options),
    method: 'post',
});

declineJoinRequest.definition = {
    methods: ['post'],
    url: '/customers/{customer}/decline-join-request',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\CustomerController::declineJoinRequest
 * @see app/Http/Controllers/CustomerController.php:229
 * @route '/customers/{customer}/decline-join-request'
 */
declineJoinRequest.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        declineJoinRequest.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\CustomerController::declineJoinRequest
 * @see app/Http/Controllers/CustomerController.php:229
 * @route '/customers/{customer}/decline-join-request'
 */
declineJoinRequest.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declineJoinRequest.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::declineJoinRequest
 * @see app/Http/Controllers/CustomerController.php:229
 * @route '/customers/{customer}/decline-join-request'
 */
const declineJoinRequestForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declineJoinRequest.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\CustomerController::declineJoinRequest
 * @see app/Http/Controllers/CustomerController.php:229
 * @route '/customers/{customer}/decline-join-request'
 */
declineJoinRequestForm.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declineJoinRequest.url(args, options),
    method: 'post',
});

declineJoinRequest.form = declineJoinRequestForm;

const customers = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    archive: Object.assign(archive, archive),
    restore: Object.assign(restore, restore),
    resendInvitation: Object.assign(resendInvitation, resendInvitation),
    acceptJoinRequest: Object.assign(acceptJoinRequest, acceptJoinRequest),
    declineJoinRequest: Object.assign(declineJoinRequest, declineJoinRequest),
};

export default customers;
