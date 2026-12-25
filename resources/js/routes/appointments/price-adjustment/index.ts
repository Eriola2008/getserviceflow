import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\AppointmentController::propose
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
export const propose = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: propose.url(args, options),
    method: 'post',
});

propose.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/price-adjustment',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::propose
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
propose.url = (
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
        propose.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::propose
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
propose.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: propose.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::propose
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
const proposeForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: propose.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::propose
 * @see app/Http/Controllers/AppointmentController.php:595
 * @route '/appointments/{appointment}/price-adjustment'
 */
proposeForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: propose.url(args, options),
    method: 'post',
});

propose.form = proposeForm;

/**
 * @see \App\Http\Controllers\AppointmentController::approve
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
export const approve = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: approve.url(args, options),
    method: 'post',
});

approve.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/price-adjustment/approve',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::approve
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
approve.url = (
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
        approve.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::approve
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
approve.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: approve.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::approve
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
const approveForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: approve.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::approve
 * @see app/Http/Controllers/AppointmentController.php:613
 * @route '/appointments/{appointment}/price-adjustment/approve'
 */
approveForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: approve.url(args, options),
    method: 'post',
});

approve.form = approveForm;

/**
 * @see \App\Http\Controllers\AppointmentController::decline
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
export const decline = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
});

decline.definition = {
    methods: ['post'],
    url: '/appointments/{appointment}/price-adjustment/decline',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\AppointmentController::decline
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
decline.url = (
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
        decline.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\AppointmentController::decline
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
decline.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::decline
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
const declineForm = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\AppointmentController::decline
 * @see app/Http/Controllers/AppointmentController.php:630
 * @route '/appointments/{appointment}/price-adjustment/decline'
 */
declineForm.post = (
    args:
        | { appointment: string | number }
        | [appointment: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
});

decline.form = declineForm;

const priceAdjustment = {
    propose: Object.assign(propose, propose),
    approve: Object.assign(approve, approve),
    decline: Object.assign(decline, decline),
};

export default priceAdjustment;
