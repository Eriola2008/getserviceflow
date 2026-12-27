import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/client/appointments',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::index
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:33
 * @route '/client/appointments'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
export const show = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/client/appointments/{appointment}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
show.url = (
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
        show.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
show.get = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
show.head = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
const showForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
showForm.get = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:105
 * @route '/client/appointments/{appointment}'
 */
showForm.head = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::confirm
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:156
 * @route '/client/appointments/{appointment}/confirm'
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
    url: '/client/appointments/{appointment}/confirm',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::confirm
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:156
 * @route '/client/appointments/{appointment}/confirm'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::confirm
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:156
 * @route '/client/appointments/{appointment}/confirm'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::confirm
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:156
 * @route '/client/appointments/{appointment}/confirm'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::confirm
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:156
 * @route '/client/appointments/{appointment}/confirm'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestReschedule
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:173
 * @route '/client/appointments/{appointment}/request-reschedule'
 */
export const requestReschedule = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: requestReschedule.url(args, options),
    method: 'post',
});

requestReschedule.definition = {
    methods: ['post'],
    url: '/client/appointments/{appointment}/request-reschedule',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestReschedule
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:173
 * @route '/client/appointments/{appointment}/request-reschedule'
 */
requestReschedule.url = (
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
        requestReschedule.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestReschedule
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:173
 * @route '/client/appointments/{appointment}/request-reschedule'
 */
requestReschedule.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: requestReschedule.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestReschedule
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:173
 * @route '/client/appointments/{appointment}/request-reschedule'
 */
const requestRescheduleForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: requestReschedule.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestReschedule
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:173
 * @route '/client/appointments/{appointment}/request-reschedule'
 */
requestRescheduleForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: requestReschedule.url(args, options),
    method: 'post',
});

requestReschedule.form = requestRescheduleForm;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestCancellation
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:190
 * @route '/client/appointments/{appointment}/request-cancellation'
 */
export const requestCancellation = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: requestCancellation.url(args, options),
    method: 'post',
});

requestCancellation.definition = {
    methods: ['post'],
    url: '/client/appointments/{appointment}/request-cancellation',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestCancellation
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:190
 * @route '/client/appointments/{appointment}/request-cancellation'
 */
requestCancellation.url = (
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
        requestCancellation.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestCancellation
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:190
 * @route '/client/appointments/{appointment}/request-cancellation'
 */
requestCancellation.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: requestCancellation.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestCancellation
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:190
 * @route '/client/appointments/{appointment}/request-cancellation'
 */
const requestCancellationForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: requestCancellation.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::requestCancellation
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:190
 * @route '/client/appointments/{appointment}/request-cancellation'
 */
requestCancellationForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: requestCancellation.url(args, options),
    method: 'post',
});

requestCancellation.form = requestCancellationForm;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::sendMessage
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:207
 * @route '/client/appointments/{appointment}/messages'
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
    url: '/client/appointments/{appointment}/messages',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::sendMessage
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:207
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::sendMessage
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:207
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::sendMessage
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:207
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::sendMessage
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:207
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
export const showPhoto = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: showPhoto.url(args, options),
    method: 'get',
});

showPhoto.definition = {
    methods: ['get', 'head'],
    url: '/client/appointments/{appointment}/photos/{photo}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
showPhoto.url = (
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
        showPhoto.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
showPhoto.get = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: showPhoto.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
showPhoto.head = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: showPhoto.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
const showPhotoForm = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
showPhotoForm.get = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::showPhoto
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:229
 * @route '/client/appointments/{appointment}/photos/{photo}'
 */
showPhotoForm.head = (
    args:
        | { appointment: string | number; photo: string | number }
        | [appointment: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

showPhoto.form = showPhotoForm;

const ClientAppointmentController = {
    index,
    show,
    confirm,
    requestReschedule,
    requestCancellation,
    sendMessage,
    showPhoto,
};

export default ClientAppointmentController;
