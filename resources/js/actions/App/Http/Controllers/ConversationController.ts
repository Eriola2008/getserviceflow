import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/conversations',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ConversationController::index
 * @see app/Http/Controllers/ConversationController.php:27
 * @route '/conversations'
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
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
export const show = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/conversations/{customer}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
show.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        show.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
show.get = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
show.head = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
const showForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
showForm.get = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\ConversationController::show
 * @see app/Http/Controllers/ConversationController.php:82
 * @route '/conversations/{customer}'
 */
showForm.head = (
    args:
        | { customer: string | number }
        | [customer: string | number]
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

/**
 * @see \App\Http\Controllers\ConversationController::store
 * @see app/Http/Controllers/ConversationController.php:115
 * @route '/conversations/{customer}/messages'
 */
export const store = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/conversations/{customer}/messages',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\ConversationController::store
 * @see app/Http/Controllers/ConversationController.php:115
 * @route '/conversations/{customer}/messages'
 */
store.url = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { customer: args };
    }

    if (Array.isArray(args)) {
        args = {
            customer: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        customer: args.customer,
    };

    return (
        store.definition.url
            .replace('{customer}', parsedArgs.customer.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\ConversationController::store
 * @see app/Http/Controllers/ConversationController.php:115
 * @route '/conversations/{customer}/messages'
 */
store.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ConversationController::store
 * @see app/Http/Controllers/ConversationController.php:115
 * @route '/conversations/{customer}/messages'
 */
const storeForm = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\ConversationController::store
 * @see app/Http/Controllers/ConversationController.php:115
 * @route '/conversations/{customer}/messages'
 */
storeForm.post = (
    args:
        | { customer: string | number }
        | [customer: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

const ConversationController = { index, show, store };

export default ConversationController;
