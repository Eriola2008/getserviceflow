import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::store
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:166
 * @route '/client/appointments/{appointment}/messages'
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
    url: '/client/appointments/{appointment}/messages',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::store
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:166
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::store
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:166
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::store
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:166
 * @route '/client/appointments/{appointment}/messages'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::store
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:166
 * @route '/client/appointments/{appointment}/messages'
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

const messages = {
    store: Object.assign(store, store),
};

export default messages;
