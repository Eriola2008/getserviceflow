import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
export const photo = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: photo.url(args, options),
    method: 'get',
});

photo.definition = {
    methods: ['get', 'head'],
    url: '/payment-proofs/{proof}/photo',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
photo.url = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { proof: args };
    }

    if (Array.isArray(args)) {
        args = {
            proof: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        proof: args.proof,
    };

    return (
        photo.definition.url
            .replace('{proof}', parsedArgs.proof.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
photo.get = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: photo.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
photo.head = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: photo.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
const photoForm = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: photo.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
photoForm.get = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: photo.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::photo
 * @see app/Http/Controllers/PaymentProofController.php:23
 * @route '/payment-proofs/{proof}/photo'
 */
photoForm.head = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: photo.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

photo.form = photoForm;

/**
 * @see \App\Http\Controllers\PaymentProofController::validate
 * @see app/Http/Controllers/PaymentProofController.php:36
 * @route '/payment-proofs/{proof}/validate'
 */
export const validate = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: validate.url(args, options),
    method: 'post',
});

validate.definition = {
    methods: ['post'],
    url: '/payment-proofs/{proof}/validate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PaymentProofController::validate
 * @see app/Http/Controllers/PaymentProofController.php:36
 * @route '/payment-proofs/{proof}/validate'
 */
validate.url = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { proof: args };
    }

    if (Array.isArray(args)) {
        args = {
            proof: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        proof: args.proof,
    };

    return (
        validate.definition.url
            .replace('{proof}', parsedArgs.proof.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\PaymentProofController::validate
 * @see app/Http/Controllers/PaymentProofController.php:36
 * @route '/payment-proofs/{proof}/validate'
 */
validate.post = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: validate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::validate
 * @see app/Http/Controllers/PaymentProofController.php:36
 * @route '/payment-proofs/{proof}/validate'
 */
const validateForm = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: validate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::validate
 * @see app/Http/Controllers/PaymentProofController.php:36
 * @route '/payment-proofs/{proof}/validate'
 */
validateForm.post = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: validate.url(args, options),
    method: 'post',
});

validate.form = validateForm;

/**
 * @see \App\Http\Controllers\PaymentProofController::decline
 * @see app/Http/Controllers/PaymentProofController.php:55
 * @route '/payment-proofs/{proof}/decline'
 */
export const decline = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
});

decline.definition = {
    methods: ['post'],
    url: '/payment-proofs/{proof}/decline',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PaymentProofController::decline
 * @see app/Http/Controllers/PaymentProofController.php:55
 * @route '/payment-proofs/{proof}/decline'
 */
decline.url = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { proof: args };
    }

    if (Array.isArray(args)) {
        args = {
            proof: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        proof: args.proof,
    };

    return (
        decline.definition.url
            .replace('{proof}', parsedArgs.proof.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\PaymentProofController::decline
 * @see app/Http/Controllers/PaymentProofController.php:55
 * @route '/payment-proofs/{proof}/decline'
 */
decline.post = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: decline.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::decline
 * @see app/Http/Controllers/PaymentProofController.php:55
 * @route '/payment-proofs/{proof}/decline'
 */
const declineForm = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaymentProofController::decline
 * @see app/Http/Controllers/PaymentProofController.php:55
 * @route '/payment-proofs/{proof}/decline'
 */
declineForm.post = (
    args:
        | { proof: string | number }
        | [proof: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: decline.url(args, options),
    method: 'post',
});

decline.form = declineForm;

const paymentProofs = {
    photo: Object.assign(photo, photo),
    validate: Object.assign(validate, validate),
    decline: Object.assign(decline, decline),
};

export default paymentProofs;
