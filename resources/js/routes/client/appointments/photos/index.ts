import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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
    url: '/client/appointments/{appointment}/photos/{photo}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentController::show
 * @see app/Http/Controllers/Client/ClientAppointmentController.php:188
 * @route '/client/appointments/{appointment}/photos/{photo}'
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

const photos = {
    show: Object.assign(show, show),
};

export default photos;
