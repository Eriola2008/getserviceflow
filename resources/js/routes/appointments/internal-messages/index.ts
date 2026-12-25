import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::store
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:22
 * @route '/appointments/{appointment}/internal-messages'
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
    url: '/appointments/{appointment}/internal-messages',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::store
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:22
 * @route '/appointments/{appointment}/internal-messages'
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
 * @see \App\Http\Controllers\AppointmentInternalMessageController::store
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:22
 * @route '/appointments/{appointment}/internal-messages'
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
 * @see \App\Http\Controllers\AppointmentInternalMessageController::store
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:22
 * @route '/appointments/{appointment}/internal-messages'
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
 * @see \App\Http\Controllers\AppointmentInternalMessageController::store
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:22
 * @route '/appointments/{appointment}/internal-messages'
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
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
export const voice = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: voice.url(args, options),
    method: 'get',
});

voice.definition = {
    methods: ['get', 'head'],
    url: '/appointments/{appointment}/internal-messages/{message}/voice',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
voice.url = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
            message: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointment: args.appointment,
        message: args.message,
    };

    return (
        voice.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace('{message}', parsedArgs.message.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
voice.get = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: voice.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
voice.head = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: voice.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
const voiceForm = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: voice.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
voiceForm.get = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: voice.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentInternalMessageController::voice
 * @see app/Http/Controllers/AppointmentInternalMessageController.php:47
 * @route '/appointments/{appointment}/internal-messages/{message}/voice'
 */
voiceForm.head = (
    args:
        | { appointment: string | number; message: string | number }
        | [appointment: string | number, message: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: voice.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

voice.form = voiceForm;

const internalMessages = {
    store: Object.assign(store, store),
    voice: Object.assign(voice, voice),
};

export default internalMessages;
