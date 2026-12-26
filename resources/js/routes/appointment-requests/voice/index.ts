import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
export const show = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/appointment-requests/{appointmentRequest}/voice',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
show.url = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointmentRequest: args };
    }

    if (Array.isArray(args)) {
        args = {
            appointmentRequest: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointmentRequest: args.appointmentRequest,
    };

    return (
        show.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
show.get = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
show.head = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
const showForm = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showForm.get = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:75
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showForm.head = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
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

const voice = {
    show: Object.assign(show, show),
};

export default voice;
