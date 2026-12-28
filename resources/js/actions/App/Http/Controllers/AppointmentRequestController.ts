import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/appointment-requests',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::index
 * @see app/Http/Controllers/AppointmentRequestController.php:39
 * @route '/appointment-requests'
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
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
export const showPhoto = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: showPhoto.url(args, options),
    method: 'get',
});

showPhoto.definition = {
    methods: ['get', 'head'],
    url: '/appointment-requests/{appointmentRequest}/photos/{photo}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showPhoto.url = (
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
        showPhoto.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showPhoto.get = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: showPhoto.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showPhoto.head = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: showPhoto.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
const showPhotoForm = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showPhotoForm.get = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showPhoto.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showPhoto
 * @see app/Http/Controllers/AppointmentRequestController.php:74
 * @route '/appointment-requests/{appointmentRequest}/photos/{photo}'
 */
showPhotoForm.head = (
    args:
        | { appointmentRequest: string | number; photo: string | number }
        | [appointmentRequest: string | number, photo: string | number],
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

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
export const showVoice = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: showVoice.url(args, options),
    method: 'get',
});

showVoice.definition = {
    methods: ['get', 'head'],
    url: '/appointment-requests/{appointmentRequest}/voice',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showVoice.url = (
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
        showVoice.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showVoice.get = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: showVoice.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showVoice.head = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: showVoice.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
const showVoiceForm = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showVoice.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showVoiceForm.get = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showVoice.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::showVoice
 * @see app/Http/Controllers/AppointmentRequestController.php:88
 * @route '/appointment-requests/{appointmentRequest}/voice'
 */
showVoiceForm.head = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: showVoice.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

showVoice.form = showVoiceForm;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::offerPrice
 * @see app/Http/Controllers/AppointmentRequestController.php:111
 * @route '/appointment-requests/{appointmentRequest}/offer-price'
 */
export const offerPrice = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: offerPrice.url(args, options),
    method: 'post',
});

offerPrice.definition = {
    methods: ['post'],
    url: '/appointment-requests/{appointmentRequest}/offer-price',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::offerPrice
 * @see app/Http/Controllers/AppointmentRequestController.php:111
 * @route '/appointment-requests/{appointmentRequest}/offer-price'
 */
offerPrice.url = (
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
        offerPrice.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::offerPrice
 * @see app/Http/Controllers/AppointmentRequestController.php:111
 * @route '/appointment-requests/{appointmentRequest}/offer-price'
 */
offerPrice.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: offerPrice.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::offerPrice
 * @see app/Http/Controllers/AppointmentRequestController.php:111
 * @route '/appointment-requests/{appointmentRequest}/offer-price'
 */
const offerPriceForm = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: offerPrice.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::offerPrice
 * @see app/Http/Controllers/AppointmentRequestController.php:111
 * @route '/appointment-requests/{appointmentRequest}/offer-price'
 */
offerPriceForm.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: offerPrice.url(args, options),
    method: 'post',
});

offerPrice.form = offerPriceForm;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::decline
 * @see app/Http/Controllers/AppointmentRequestController.php:199
 * @route '/appointment-requests/{appointmentRequest}/decline'
 */
export const decline = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
});

decline.definition = {
    methods: ['post'],
    url: '/appointment-requests/{appointmentRequest}/decline',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentRequestController::decline
 * @see app/Http/Controllers/AppointmentRequestController.php:199
 * @route '/appointment-requests/{appointmentRequest}/decline'
 */
decline.url = (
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
        decline.definition.url
            .replace(
                '{appointmentRequest}',
                parsedArgs.appointmentRequest.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentRequestController::decline
 * @see app/Http/Controllers/AppointmentRequestController.php:199
 * @route '/appointment-requests/{appointmentRequest}/decline'
 */
decline.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::decline
 * @see app/Http/Controllers/AppointmentRequestController.php:199
 * @route '/appointment-requests/{appointmentRequest}/decline'
 */
const declineForm = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentRequestController::decline
 * @see app/Http/Controllers/AppointmentRequestController.php:199
 * @route '/appointment-requests/{appointmentRequest}/decline'
 */
declineForm.post = (
    args:
        | { appointmentRequest: string | number }
        | [appointmentRequest: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
});

decline.form = declineForm;

const AppointmentRequestController = {
    index,
    showPhoto,
    showVoice,
    offerPrice,
    decline,
};

export default AppointmentRequestController;
