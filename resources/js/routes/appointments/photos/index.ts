import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentPhotoController::store
 * @see app/Http/Controllers/AppointmentPhotoController.php:24
 * @route '/appointments/{appointment}/photos'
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
    url: '/appointments/{appointment}/photos',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::store
 * @see app/Http/Controllers/AppointmentPhotoController.php:24
 * @route '/appointments/{appointment}/photos'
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
 * @see \App\Http\Controllers\AppointmentPhotoController::store
 * @see app/Http/Controllers/AppointmentPhotoController.php:24
 * @route '/appointments/{appointment}/photos'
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
 * @see \App\Http\Controllers\AppointmentPhotoController::store
 * @see app/Http/Controllers/AppointmentPhotoController.php:24
 * @route '/appointments/{appointment}/photos'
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
 * @see \App\Http\Controllers\AppointmentPhotoController::store
 * @see app/Http/Controllers/AppointmentPhotoController.php:24
 * @route '/appointments/{appointment}/photos'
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

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
export const show = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/appointments/{appointment}/photos/{photo}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
show.url = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
            photo: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
        photo: args.photo,
    };

    return (
        show.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
show.get = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
show.head = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
const showForm = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
showForm.get = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::show
 * @see app/Http/Controllers/AppointmentPhotoController.php:37
 * @route '/appointments/{appointment}/photos/{photo}'
 */
showForm.head = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

show.form = showForm;

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::destroy
 * @see app/Http/Controllers/AppointmentPhotoController.php:50
 * @route '/appointments/{appointment}/photos/{photo}'
 */
export const destroy = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/appointments/{appointment}/photos/{photo}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::destroy
 * @see app/Http/Controllers/AppointmentPhotoController.php:50
 * @route '/appointments/{appointment}/photos/{photo}'
 */
destroy.url = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
            photo: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
        photo: args.photo,
    };

    return (
        destroy.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::destroy
 * @see app/Http/Controllers/AppointmentPhotoController.php:50
 * @route '/appointments/{appointment}/photos/{photo}'
 */
destroy.delete = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::destroy
 * @see app/Http/Controllers/AppointmentPhotoController.php:50
 * @route '/appointments/{appointment}/photos/{photo}'
 */
const destroyForm = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentPhotoController::destroy
 * @see app/Http/Controllers/AppointmentPhotoController.php:50
 * @route '/appointments/{appointment}/photos/{photo}'
 */
destroyForm.delete = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

destroy.form = destroyForm;

const photos = {
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    destroy: Object.assign(destroy, destroy),
};

export default photos;
