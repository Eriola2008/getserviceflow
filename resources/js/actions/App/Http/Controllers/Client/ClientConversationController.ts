import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/client/conversations',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::index
 * @see app/Http/Controllers/Client/ClientConversationController.php:27
 * @route '/client/conversations'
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
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
export const show = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/client/conversations/{organizationMember}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
show.url = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { organizationMember: args };
    }

    if (Array.isArray(args)) {
        args = {
            organizationMember: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        organizationMember: args.organizationMember,
    };

    return (
        show.definition.url
            .replace(
                '{organizationMember}',
                parsedArgs.organizationMember.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
show.get = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
show.head = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
const showForm = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
showForm.get = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::show
 * @see app/Http/Controllers/Client/ClientConversationController.php:70
 * @route '/client/conversations/{organizationMember}'
 */
showForm.head = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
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
 * @see \App\Http\Controllers\Client\ClientConversationController::store
 * @see app/Http/Controllers/Client/ClientConversationController.php:103
 * @route '/client/conversations/{organizationMember}/messages'
 */
export const store = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/client/conversations/{organizationMember}/messages',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::store
 * @see app/Http/Controllers/Client/ClientConversationController.php:103
 * @route '/client/conversations/{organizationMember}/messages'
 */
store.url = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { organizationMember: args };
    }

    if (Array.isArray(args)) {
        args = {
            organizationMember: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        organizationMember: args.organizationMember,
    };

    return (
        store.definition.url
            .replace(
                '{organizationMember}',
                parsedArgs.organizationMember.toString(),
            )
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::store
 * @see app/Http/Controllers/Client/ClientConversationController.php:103
 * @route '/client/conversations/{organizationMember}/messages'
 */
store.post = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::store
 * @see app/Http/Controllers/Client/ClientConversationController.php:103
 * @route '/client/conversations/{organizationMember}/messages'
 */
const storeForm = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientConversationController::store
 * @see app/Http/Controllers/Client/ClientConversationController.php:103
 * @route '/client/conversations/{organizationMember}/messages'
 */
storeForm.post = (
    args:
        | { organizationMember: string | number }
        | [organizationMember: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;

const ClientConversationController = { index, show, store };

export default ClientConversationController;
