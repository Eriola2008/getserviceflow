import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/contracts',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::index
 * @see app/Http/Controllers/ContractController.php:27
 * @route '/contracts'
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
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/contracts/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::create
 * @see app/Http/Controllers/ContractController.php:69
 * @route '/contracts/create'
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
 * @see \App\Http\Controllers\ContractController::store
 * @see app/Http/Controllers/ContractController.php:82
 * @route '/contracts'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/contracts',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ContractController::store
 * @see app/Http/Controllers/ContractController.php:82
 * @route '/contracts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ContractController::store
 * @see app/Http/Controllers/ContractController.php:82
 * @route '/contracts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::store
 * @see app/Http/Controllers/ContractController.php:82
 * @route '/contracts'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::store
 * @see app/Http/Controllers/ContractController.php:82
 * @route '/contracts'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
export const edit = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/contracts/{contract}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
edit.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        edit.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
edit.get = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
edit.head = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
const editForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
editForm.get = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ContractController::edit
 * @see app/Http/Controllers/ContractController.php:95
 * @route '/contracts/{contract}/edit'
 */
editForm.head = (
    args:
        | { contract: string | number }
        | [contract: string | number]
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
 * @see \App\Http\Controllers\ContractController::update
 * @see app/Http/Controllers/ContractController.php:112
 * @route '/contracts/{contract}'
 */
export const update = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/contracts/{contract}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\ContractController::update
 * @see app/Http/Controllers/ContractController.php:112
 * @route '/contracts/{contract}'
 */
update.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        update.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::update
 * @see app/Http/Controllers/ContractController.php:112
 * @route '/contracts/{contract}'
 */
update.patch = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\ContractController::update
 * @see app/Http/Controllers/ContractController.php:112
 * @route '/contracts/{contract}'
 */
const updateForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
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
 * @see \App\Http\Controllers\ContractController::update
 * @see app/Http/Controllers/ContractController.php:112
 * @route '/contracts/{contract}'
 */
updateForm.patch = (
    args:
        | { contract: string | number }
        | [contract: string | number]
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
 * @see \App\Http\Controllers\ContractController::pause
 * @see app/Http/Controllers/ContractController.php:125
 * @route '/contracts/{contract}/pause'
 */
export const pause = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: pause.url(args, options),
    method: 'post',
});

pause.definition = {
    methods: ['post'],
    url: '/contracts/{contract}/pause',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ContractController::pause
 * @see app/Http/Controllers/ContractController.php:125
 * @route '/contracts/{contract}/pause'
 */
pause.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        pause.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::pause
 * @see app/Http/Controllers/ContractController.php:125
 * @route '/contracts/{contract}/pause'
 */
pause.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: pause.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::pause
 * @see app/Http/Controllers/ContractController.php:125
 * @route '/contracts/{contract}/pause'
 */
const pauseForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: pause.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::pause
 * @see app/Http/Controllers/ContractController.php:125
 * @route '/contracts/{contract}/pause'
 */
pauseForm.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: pause.url(args, options),
    method: 'post',
});

pause.form = pauseForm;

/**
 * @see \App\Http\Controllers\ContractController::resume
 * @see app/Http/Controllers/ContractController.php:130
 * @route '/contracts/{contract}/resume'
 */
export const resume = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
});

resume.definition = {
    methods: ['post'],
    url: '/contracts/{contract}/resume',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ContractController::resume
 * @see app/Http/Controllers/ContractController.php:130
 * @route '/contracts/{contract}/resume'
 */
resume.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        resume.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::resume
 * @see app/Http/Controllers/ContractController.php:130
 * @route '/contracts/{contract}/resume'
 */
resume.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::resume
 * @see app/Http/Controllers/ContractController.php:130
 * @route '/contracts/{contract}/resume'
 */
const resumeForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resume.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::resume
 * @see app/Http/Controllers/ContractController.php:130
 * @route '/contracts/{contract}/resume'
 */
resumeForm.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resume.url(args, options),
    method: 'post',
});

resume.form = resumeForm;

/**
 * @see \App\Http\Controllers\ContractController::end
 * @see app/Http/Controllers/ContractController.php:135
 * @route '/contracts/{contract}/end'
 */
export const end = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: end.url(args, options),
    method: 'post',
});

end.definition = {
    methods: ['post'],
    url: '/contracts/{contract}/end',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ContractController::end
 * @see app/Http/Controllers/ContractController.php:135
 * @route '/contracts/{contract}/end'
 */
end.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        end.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::end
 * @see app/Http/Controllers/ContractController.php:135
 * @route '/contracts/{contract}/end'
 */
end.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: end.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::end
 * @see app/Http/Controllers/ContractController.php:135
 * @route '/contracts/{contract}/end'
 */
const endForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: end.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::end
 * @see app/Http/Controllers/ContractController.php:135
 * @route '/contracts/{contract}/end'
 */
endForm.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: end.url(args, options),
    method: 'post',
});

end.form = endForm;

/**
 * @see \App\Http\Controllers\ContractController::cancel
 * @see app/Http/Controllers/ContractController.php:140
 * @route '/contracts/{contract}/cancel'
 */
export const cancel = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
});

cancel.definition = {
    methods: ['post'],
    url: '/contracts/{contract}/cancel',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ContractController::cancel
 * @see app/Http/Controllers/ContractController.php:140
 * @route '/contracts/{contract}/cancel'
 */
cancel.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        cancel.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::cancel
 * @see app/Http/Controllers/ContractController.php:140
 * @route '/contracts/{contract}/cancel'
 */
cancel.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::cancel
 * @see app/Http/Controllers/ContractController.php:140
 * @route '/contracts/{contract}/cancel'
 */
const cancelForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::cancel
 * @see app/Http/Controllers/ContractController.php:140
 * @route '/contracts/{contract}/cancel'
 */
cancelForm.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
});

cancel.form = cancelForm;

/**
 * @see \App\Http\Controllers\ContractController::generateAppointments
 * @see app/Http/Controllers/ContractController.php:172
 * @route '/contracts/{contract}/generate-appointments'
 */
export const generateAppointments = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: generateAppointments.url(args, options),
    method: 'post',
});

generateAppointments.definition = {
    methods: ['post'],
    url: '/contracts/{contract}/generate-appointments',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ContractController::generateAppointments
 * @see app/Http/Controllers/ContractController.php:172
 * @route '/contracts/{contract}/generate-appointments'
 */
generateAppointments.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        generateAppointments.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ContractController::generateAppointments
 * @see app/Http/Controllers/ContractController.php:172
 * @route '/contracts/{contract}/generate-appointments'
 */
generateAppointments.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: generateAppointments.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::generateAppointments
 * @see app/Http/Controllers/ContractController.php:172
 * @route '/contracts/{contract}/generate-appointments'
 */
const generateAppointmentsForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: generateAppointments.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ContractController::generateAppointments
 * @see app/Http/Controllers/ContractController.php:172
 * @route '/contracts/{contract}/generate-appointments'
 */
generateAppointmentsForm.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: generateAppointments.url(args, options),
    method: 'post',
});

generateAppointments.form = generateAppointmentsForm;

const contracts = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    pause: Object.assign(pause, pause),
    resume: Object.assign(resume, resume),
    end: Object.assign(end, end),
    cancel: Object.assign(cancel, cancel),
    generateAppointments: Object.assign(
        generateAppointments,
        generateAppointments,
    ),
};

export default contracts;
