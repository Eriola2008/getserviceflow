import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
export const show = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/appointment-requests/{appointmentRequest}/photos/{photo}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
show.url = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            appointmentRequest: args[0],
            photo: args[1],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        appointmentRequest: args.appointmentRequest,
        photo: args.photo,
    };

    return (
        show.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
show.get = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
show.head = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
const showForm = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showForm.get = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::show
 * @see app/Http/Controllers/AppointmentRequestController.php:61
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showForm.head = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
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
