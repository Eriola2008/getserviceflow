import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/client/contracts',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientContractController::index
 * @see app/Http/Controllers/Client/ClientContractController.php:13
 * @route '/client/contracts'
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
 * @see \App\Http\Controllers\Client\ClientContractController::sign
 * @see app/Http/Controllers/Client/ClientContractController.php:42
 * @route '/client/contracts/{contract}/sign'
 */
export const sign = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: sign.url(args, options),
    method: 'post',
});

sign.definition = {
    methods: ['post'],
    url: '/client/contracts/{contract}/sign',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientContractController::sign
 * @see app/Http/Controllers/Client/ClientContractController.php:42
 * @route '/client/contracts/{contract}/sign'
 */
sign.url = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { contract: args };
    }

    if (Array.isArray(args)) {
        args = {
            contract: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        contract: args.contract,
    };

    return (
        sign.definition.url
            .replace('{contract}', parsedArgs.contract.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientContractController::sign
 * @see app/Http/Controllers/Client/ClientContractController.php:42
 * @route '/client/contracts/{contract}/sign'
 */
sign.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: sign.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientContractController::sign
 * @see app/Http/Controllers/Client/ClientContractController.php:42
 * @route '/client/contracts/{contract}/sign'
 */
const signForm = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: sign.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientContractController::sign
 * @see app/Http/Controllers/Client/ClientContractController.php:42
 * @route '/client/contracts/{contract}/sign'
 */
signForm.post = (
    args:
        | { contract: string | number }
        | [contract: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: sign.url(args, options),
    method: 'post',
});

sign.form = signForm;

const contracts = {
    index: Object.assign(index, index),
    sign: Object.assign(sign, sign),
};

export default contracts;
