import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
export const create = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/appointments/{appointment}/reports/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
create.url = (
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
        create.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
create.get = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
create.head = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
const createForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
createForm.get = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentReportController::create
 * @see app/Http/Controllers/AppointmentReportController.php:23
 * @route '/appointments/{appointment}/reports/create'
 */
createForm.head = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

create.form = createForm;

/**
 * @see \App\Http\Controllers\AppointmentReportController::store
 * @see app/Http/Controllers/AppointmentReportController.php:81
 * @route '/appointments/{appointment}/reports'
 */
export const store = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/reports',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentReportController::store
 * @see app/Http/Controllers/AppointmentReportController.php:81
 * @route '/appointments/{appointment}/reports'
 */
store.url = (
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
        store.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentReportController::store
 * @see app/Http/Controllers/AppointmentReportController.php:81
 * @route '/appointments/{appointment}/reports'
 */
store.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentReportController::store
 * @see app/Http/Controllers/AppointmentReportController.php:81
 * @route '/appointments/{appointment}/reports'
 */
const storeForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentReportController::store
 * @see app/Http/Controllers/AppointmentReportController.php:81
 * @route '/appointments/{appointment}/reports'
 */
storeForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

const reports = {
    create: Object.assign(create, create),
    store: Object.assign(store, store),
};

export default reports;
