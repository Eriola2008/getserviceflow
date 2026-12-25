import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/appointments',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::index
 * @see app/Http/Controllers/AppointmentController.php:51
 * @route '/appointments'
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
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
export const calendar = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: calendar.url(options),
    method: 'get',
});

calendar.definition = {
    methods: ['get', 'head'],
    url: '/appointments/calendar',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
calendar.url = (options?: RouteQueryOptions) => {
    return calendar.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
calendar.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendar.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
calendar.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: calendar.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
const calendarForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: calendar.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
calendarForm.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: calendar.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::calendar
 * @see app/Http/Controllers/AppointmentController.php:151
 * @route '/appointments/calendar'
 */
calendarForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: calendar.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

calendar.form = calendarForm;

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/appointments/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::create
 * @see app/Http/Controllers/AppointmentController.php:240
 * @route '/appointments/create'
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
 * @see \App\Http\Controllers\AppointmentController::store
 * @see app/Http/Controllers/AppointmentController.php:261
 * @route '/appointments'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/appointments',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::store
 * @see app/Http/Controllers/AppointmentController.php:261
 * @route '/appointments'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AppointmentController::store
 * @see app/Http/Controllers/AppointmentController.php:261
 * @route '/appointments'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::store
 * @see app/Http/Controllers/AppointmentController.php:261
 * @route '/appointments'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::store
 * @see app/Http/Controllers/AppointmentController.php:261
 * @route '/appointments'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
export const edit = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/appointments/{appointment}/edit',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
edit.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        edit.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
edit.get = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
edit.head = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
const editForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
editForm.get = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentController::edit
 * @see app/Http/Controllers/AppointmentController.php:276
 * @route '/appointments/{appointment}/edit'
 */
editForm.head = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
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
 * @see \App\Http\Controllers\AppointmentController::update
 * @see app/Http/Controllers/AppointmentController.php:387
 * @route '/appointments/{appointment}'
 */
export const update = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/appointments/{appointment}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\AppointmentController::update
 * @see app/Http/Controllers/AppointmentController.php:387
 * @route '/appointments/{appointment}'
 */
update.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        update.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::update
 * @see app/Http/Controllers/AppointmentController.php:387
 * @route '/appointments/{appointment}'
 */
update.patch = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\AppointmentController::update
 * @see app/Http/Controllers/AppointmentController.php:387
 * @route '/appointments/{appointment}'
 */
const updateForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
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
 * @see \App\Http\Controllers\AppointmentController::update
 * @see app/Http/Controllers/AppointmentController.php:387
 * @route '/appointments/{appointment}'
 */
updateForm.patch = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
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
 * @see \App\Http\Controllers\AppointmentController::cancel
 * @see app/Http/Controllers/AppointmentController.php:400
 * @route '/appointments/{appointment}/cancel'
 */
export const cancel = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
});

cancel.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/cancel',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::cancel
 * @see app/Http/Controllers/AppointmentController.php:400
 * @route '/appointments/{appointment}/cancel'
 */
cancel.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        cancel.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::cancel
 * @see app/Http/Controllers/AppointmentController.php:400
 * @route '/appointments/{appointment}/cancel'
 */
cancel.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::cancel
 * @see app/Http/Controllers/AppointmentController.php:400
 * @route '/appointments/{appointment}/cancel'
 */
const cancelForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::cancel
 * @see app/Http/Controllers/AppointmentController.php:400
 * @route '/appointments/{appointment}/cancel'
 */
cancelForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
});

cancel.form = cancelForm;

/**
 * @see \App\Http\Controllers\AppointmentController::reschedule
 * @see app/Http/Controllers/AppointmentController.php:421
 * @route '/appointments/{appointment}/reschedule'
 */
export const reschedule = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reschedule.url(args, options),
    method: 'post',
});

reschedule.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/reschedule',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::reschedule
 * @see app/Http/Controllers/AppointmentController.php:421
 * @route '/appointments/{appointment}/reschedule'
 */
reschedule.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        reschedule.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::reschedule
 * @see app/Http/Controllers/AppointmentController.php:421
 * @route '/appointments/{appointment}/reschedule'
 */
reschedule.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reschedule.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::reschedule
 * @see app/Http/Controllers/AppointmentController.php:421
 * @route '/appointments/{appointment}/reschedule'
 */
const rescheduleForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reschedule.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::reschedule
 * @see app/Http/Controllers/AppointmentController.php:421
 * @route '/appointments/{appointment}/reschedule'
 */
rescheduleForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reschedule.url(args, options),
    method: 'post',
});

reschedule.form = rescheduleForm;

/**
 * @see \App\Http\Controllers\AppointmentController::assign
 * @see app/Http/Controllers/AppointmentController.php:445
 * @route '/appointments/{appointment}/assign'
 */
export const assign = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: assign.url(args, options),
    method: 'post',
});

assign.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/assign',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::assign
 * @see app/Http/Controllers/AppointmentController.php:445
 * @route '/appointments/{appointment}/assign'
 */
assign.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        assign.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::assign
 * @see app/Http/Controllers/AppointmentController.php:445
 * @route '/appointments/{appointment}/assign'
 */
assign.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: assign.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::assign
 * @see app/Http/Controllers/AppointmentController.php:445
 * @route '/appointments/{appointment}/assign'
 */
const assignForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: assign.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::assign
 * @see app/Http/Controllers/AppointmentController.php:445
 * @route '/appointments/{appointment}/assign'
 */
assignForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: assign.url(args, options),
    method: 'post',
});

assign.form = assignForm;

/**
 * @see \App\Http\Controllers\AppointmentController::unassign
 * @see app/Http/Controllers/AppointmentController.php:464
 * @route '/appointments/{appointment}/assignments/{assignment}'
 */
export const unassign = (
    args:
        | { appointment: string | number; assignment: string | number }
        | [appointment: string | number, assignment: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: unassign.url(args, options),
    method: 'delete',
});

unassign.definition = {
    methods: ['delete'],
    url: '/appointments/{appointment}/assignments/{assignment}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\AppointmentController::unassign
 * @see app/Http/Controllers/AppointmentController.php:464
 * @route '/appointments/{appointment}/assignments/{assignment}'
 */
unassign.url = (
    args:
        | { appointment: string | number; assignment: string | number }
        | [appointment: string | number, assignment: string | number],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
            assignment: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
        assignment: args.assignment,
    };

    return (
        unassign.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::unassign
 * @see app/Http/Controllers/AppointmentController.php:464
 * @route '/appointments/{appointment}/assignments/{assignment}'
 */
unassign.delete = (
    args:
        | { appointment: string | number; assignment: string | number }
        | [appointment: string | number, assignment: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: unassign.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\AppointmentController::unassign
 * @see app/Http/Controllers/AppointmentController.php:464
 * @route '/appointments/{appointment}/assignments/{assignment}'
 */
const unassignForm = (
    args:
        | { appointment: string | number; assignment: string | number }
        | [appointment: string | number, assignment: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: unassign.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::unassign
 * @see app/Http/Controllers/AppointmentController.php:464
 * @route '/appointments/{appointment}/assignments/{assignment}'
 */
unassignForm.delete = (
    args:
        | { appointment: string | number; assignment: string | number }
        | [appointment: string | number, assignment: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: unassign.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

unassign.form = unassignForm;

/**
 * @see \App\Http\Controllers\AppointmentController::confirm
 * @see app/Http/Controllers/AppointmentController.php:501
 * @route '/appointments/{appointment}/confirm'
 */
export const confirm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
});

confirm.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/confirm',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::confirm
 * @see app/Http/Controllers/AppointmentController.php:501
 * @route '/appointments/{appointment}/confirm'
 */
confirm.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        confirm.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::confirm
 * @see app/Http/Controllers/AppointmentController.php:501
 * @route '/appointments/{appointment}/confirm'
 */
confirm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::confirm
 * @see app/Http/Controllers/AppointmentController.php:501
 * @route '/appointments/{appointment}/confirm'
 */
const confirmForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::confirm
 * @see app/Http/Controllers/AppointmentController.php:501
 * @route '/appointments/{appointment}/confirm'
 */
confirmForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
});

confirm.form = confirmForm;

/**
 * @see \App\Http\Controllers\AppointmentController::start
 * @see app/Http/Controllers/AppointmentController.php:506
 * @route '/appointments/{appointment}/start'
 */
export const start = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
});

start.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/start',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::start
 * @see app/Http/Controllers/AppointmentController.php:506
 * @route '/appointments/{appointment}/start'
 */
start.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        start.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::start
 * @see app/Http/Controllers/AppointmentController.php:506
 * @route '/appointments/{appointment}/start'
 */
start.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::start
 * @see app/Http/Controllers/AppointmentController.php:506
 * @route '/appointments/{appointment}/start'
 */
const startForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: start.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::start
 * @see app/Http/Controllers/AppointmentController.php:506
 * @route '/appointments/{appointment}/start'
 */
startForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: start.url(args, options),
    method: 'post',
});

start.form = startForm;

/**
 * @see \App\Http\Controllers\AppointmentController::complete
 * @see app/Http/Controllers/AppointmentController.php:516
 * @route '/appointments/{appointment}/complete'
 */
export const complete = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
});

complete.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/complete',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::complete
 * @see app/Http/Controllers/AppointmentController.php:516
 * @route '/appointments/{appointment}/complete'
 */
complete.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        complete.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::complete
 * @see app/Http/Controllers/AppointmentController.php:516
 * @route '/appointments/{appointment}/complete'
 */
complete.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::complete
 * @see app/Http/Controllers/AppointmentController.php:516
 * @route '/appointments/{appointment}/complete'
 */
const completeForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: complete.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::complete
 * @see app/Http/Controllers/AppointmentController.php:516
 * @route '/appointments/{appointment}/complete'
 */
completeForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: complete.url(args, options),
    method: 'post',
});

complete.form = completeForm;

/**
 * @see \App\Http\Controllers\AppointmentController::validateCompletion
 * @see app/Http/Controllers/AppointmentController.php:541
 * @route '/appointments/{appointment}/validate'
 */
export const validateCompletion = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: validateCompletion.url(args, options),
    method: 'post',
});

validateCompletion.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/validate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::validateCompletion
 * @see app/Http/Controllers/AppointmentController.php:541
 * @route '/appointments/{appointment}/validate'
 */
validateCompletion.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        validateCompletion.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::validateCompletion
 * @see app/Http/Controllers/AppointmentController.php:541
 * @route '/appointments/{appointment}/validate'
 */
validateCompletion.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: validateCompletion.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::validateCompletion
 * @see app/Http/Controllers/AppointmentController.php:541
 * @route '/appointments/{appointment}/validate'
 */
const validateCompletionForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: validateCompletion.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::validateCompletion
 * @see app/Http/Controllers/AppointmentController.php:541
 * @route '/appointments/{appointment}/validate'
 */
validateCompletionForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: validateCompletion.url(args, options),
    method: 'post',
});

validateCompletion.form = validateCompletionForm;

/**
 * @see \App\Http\Controllers\AppointmentController::requestCorrection
 * @see app/Http/Controllers/AppointmentController.php:564
 * @route '/appointments/{appointment}/request-correction'
 */
export const requestCorrection = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: requestCorrection.url(args, options),
    method: 'post',
});

requestCorrection.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/request-correction',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::requestCorrection
 * @see app/Http/Controllers/AppointmentController.php:564
 * @route '/appointments/{appointment}/request-correction'
 */
requestCorrection.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        requestCorrection.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::requestCorrection
 * @see app/Http/Controllers/AppointmentController.php:564
 * @route '/appointments/{appointment}/request-correction'
 */
requestCorrection.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: requestCorrection.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::requestCorrection
 * @see app/Http/Controllers/AppointmentController.php:564
 * @route '/appointments/{appointment}/request-correction'
 */
const requestCorrectionForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: requestCorrection.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::requestCorrection
 * @see app/Http/Controllers/AppointmentController.php:564
 * @route '/appointments/{appointment}/request-correction'
 */
requestCorrectionForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: requestCorrection.url(args, options),
    method: 'post',
});

requestCorrection.form = requestCorrectionForm;

/**
 * @see \App\Http\Controllers\AppointmentController::noShow
 * @see app/Http/Controllers/AppointmentController.php:587
 * @route '/appointments/{appointment}/no-show'
 */
export const noShow = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: noShow.url(args, options),
    method: 'post',
});

noShow.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/no-show',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::noShow
 * @see app/Http/Controllers/AppointmentController.php:587
 * @route '/appointments/{appointment}/no-show'
 */
noShow.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        noShow.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::noShow
 * @see app/Http/Controllers/AppointmentController.php:587
 * @route '/appointments/{appointment}/no-show'
 */
noShow.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: noShow.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::noShow
 * @see app/Http/Controllers/AppointmentController.php:587
 * @route '/appointments/{appointment}/no-show'
 */
const noShowForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: noShow.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::noShow
 * @see app/Http/Controllers/AppointmentController.php:587
 * @route '/appointments/{appointment}/no-show'
 */
noShowForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: noShow.url(args, options),
    method: 'post',
});

noShow.form = noShowForm;

/**
 * @see \App\Http\Controllers\AppointmentController::sendMessage
 * @see app/Http/Controllers/AppointmentController.php:652
 * @route '/appointments/{appointment}/messages'
 */
export const sendMessage = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: sendMessage.url(args, options),
    method: 'post',
});

sendMessage.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/messages',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::sendMessage
 * @see app/Http/Controllers/AppointmentController.php:652
 * @route '/appointments/{appointment}/messages'
 */
sendMessage.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        sendMessage.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::sendMessage
 * @see app/Http/Controllers/AppointmentController.php:652
 * @route '/appointments/{appointment}/messages'
 */
sendMessage.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: sendMessage.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::sendMessage
 * @see app/Http/Controllers/AppointmentController.php:652
 * @route '/appointments/{appointment}/messages'
 */
const sendMessageForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: sendMessage.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::sendMessage
 * @see app/Http/Controllers/AppointmentController.php:652
 * @route '/appointments/{appointment}/messages'
 */
sendMessageForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: sendMessage.url(args, options),
    method: 'post',
});

sendMessage.form = sendMessageForm;

/**
 * @see \App\Http\Controllers\AppointmentController::proposePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
export const proposePriceAdjustment = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: proposePriceAdjustment.url(args, options),
    method: 'post',
});

proposePriceAdjustment.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/price-adjustment',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::proposePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
proposePriceAdjustment.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        proposePriceAdjustment.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::proposePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
proposePriceAdjustment.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: proposePriceAdjustment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::proposePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
const proposePriceAdjustmentForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: proposePriceAdjustment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::proposePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
proposePriceAdjustmentForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: proposePriceAdjustment.url(args, options),
    method: 'post',
});

proposePriceAdjustment.form = proposePriceAdjustmentForm;

/**
 * @see \App\Http\Controllers\AppointmentController::approvePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
export const approvePriceAdjustment = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: approvePriceAdjustment.url(args, options),
    method: 'post',
});

approvePriceAdjustment.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/price-adjustment/approve',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::approvePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
approvePriceAdjustment.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        approvePriceAdjustment.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::approvePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
approvePriceAdjustment.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: approvePriceAdjustment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::approvePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
const approvePriceAdjustmentForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: approvePriceAdjustment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::approvePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
approvePriceAdjustmentForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: approvePriceAdjustment.url(args, options),
    method: 'post',
});

approvePriceAdjustment.form = approvePriceAdjustmentForm;

/**
 * @see \App\Http\Controllers\AppointmentController::declinePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
export const declinePriceAdjustment = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declinePriceAdjustment.url(args, options),
    method: 'post',
});

declinePriceAdjustment.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/price-adjustment/decline',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::declinePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
declinePriceAdjustment.url = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
    };

    return (
        declinePriceAdjustment.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::declinePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
declinePriceAdjustment.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declinePriceAdjustment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::declinePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
const declinePriceAdjustmentForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declinePriceAdjustment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::declinePriceAdjustment
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
declinePriceAdjustmentForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declinePriceAdjustment.url(args, options),
    method: 'post',
});

declinePriceAdjustment.form = declinePriceAdjustmentForm;

const AppointmentController = {
    index,
    calendar,
    create,
    store,
    edit,
    update,
    cancel,
    reschedule,
    assign,
    unassign,
    confirm,
    start,
    complete,
    validateCompletion,
    requestCorrection,
    noShow,
    sendMessage,
    proposePriceAdjustment,
    approvePriceAdjustment,
    declinePriceAdjustment,
};

export default AppointmentController;
