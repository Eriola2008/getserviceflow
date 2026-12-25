import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/client/appointment-requests/create',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:31
 * @route '/client/appointment-requests/create'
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
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:52
 * @route '/client/appointment-requests'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/client/appointment-requests',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:52
 * @route '/client/appointment-requests'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:52
 * @route '/client/appointment-requests'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:52
 * @route '/client/appointment-requests'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:52
 * @route '/client/appointment-requests'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::acceptOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:145
 * @route '/client/appointment-requests/{appointmentRequest}/accept-offer'
 */
export const acceptOffer = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: acceptOffer.url(args, options),
    method: 'post',
});

acceptOffer.definition = {
    methods: ['post'],
    url: '/client/appointment-requests/{appointmentRequest}/accept-offer',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::acceptOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:145
 * @route '/client/appointment-requests/{appointmentRequest}/accept-offer'
 */
acceptOffer.url = (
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
        acceptOffer.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::acceptOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:145
 * @route '/client/appointment-requests/{appointmentRequest}/accept-offer'
 */
acceptOffer.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: acceptOffer.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::acceptOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:145
 * @route '/client/appointment-requests/{appointmentRequest}/accept-offer'
 */
const acceptOfferForm = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: acceptOffer.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::acceptOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:145
 * @route '/client/appointment-requests/{appointmentRequest}/accept-offer'
 */
acceptOfferForm.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: acceptOffer.url(args, options),
    method: 'post',
});

acceptOffer.form = acceptOfferForm;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::declineOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:193
 * @route '/client/appointment-requests/{appointmentRequest}/decline-offer'
 */
export const declineOffer = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declineOffer.url(args, options),
    method: 'post',
});

declineOffer.definition = {
    methods: ['post'],
    url: '/client/appointment-requests/{appointmentRequest}/decline-offer',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::declineOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:193
 * @route '/client/appointment-requests/{appointmentRequest}/decline-offer'
 */
declineOffer.url = (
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
        declineOffer.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::declineOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:193
 * @route '/client/appointment-requests/{appointmentRequest}/decline-offer'
 */
declineOffer.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: declineOffer.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::declineOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:193
 * @route '/client/appointment-requests/{appointmentRequest}/decline-offer'
 */
const declineOfferForm = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declineOffer.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAppointmentRequestController::declineOffer
 * @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:193
 * @route '/client/appointment-requests/{appointmentRequest}/decline-offer'
 */
declineOfferForm.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: declineOffer.url(args, options),
    method: 'post',
});

declineOffer.form = declineOfferForm;

const appointmentRequests = {
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    acceptOffer: Object.assign(acceptOffer, acceptOffer),
    declineOffer: Object.assign(declineOffer, declineOffer),
};

export default appointmentRequests;
