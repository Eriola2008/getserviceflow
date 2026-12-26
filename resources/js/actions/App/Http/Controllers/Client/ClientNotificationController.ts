import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/client/notifications',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::index
 * @see app/Http/Controllers/Client/ClientNotificationController.php:15
 * @route '/client/notifications'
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
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:38
 * @route '/client/notifications/{notification}/read'
 */
export const markAsRead = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: markAsRead.url(args, options),
    method: 'post',
});

markAsRead.definition = {
    methods: ['post'],
    url: '/client/notifications/{notification}/read',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:38
 * @route '/client/notifications/{notification}/read'
 */
markAsRead.url = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { notification: args };
    }

    if (Array.isArray(args)) {
        args = {
            notification: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        notification: args.notification,
    };

    return (
        markAsRead.definition.url
            .replace('{notification}', parsedArgs.notification.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:38
 * @route '/client/notifications/{notification}/read'
 */
markAsRead.post = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: markAsRead.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:38
 * @route '/client/notifications/{notification}/read'
 */
const markAsReadForm = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: markAsRead.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:38
 * @route '/client/notifications/{notification}/read'
 */
markAsReadForm.post = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: markAsRead.url(args, options),
    method: 'post',
});

markAsRead.form = markAsReadForm;

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAllAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:46
 * @route '/client/notifications/read-all'
 */
export const markAllAsRead = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: markAllAsRead.url(options),
    method: 'post',
});

markAllAsRead.definition = {
    methods: ['post'],
    url: '/client/notifications/read-all',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAllAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:46
 * @route '/client/notifications/read-all'
 */
markAllAsRead.url = (options?: RouteQueryOptions) => {
    return markAllAsRead.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAllAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:46
 * @route '/client/notifications/read-all'
 */
markAllAsRead.post = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: markAllAsRead.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAllAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:46
 * @route '/client/notifications/read-all'
 */
const markAllAsReadForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: markAllAsRead.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientNotificationController::markAllAsRead
 * @see app/Http/Controllers/Client/ClientNotificationController.php:46
 * @route '/client/notifications/read-all'
 */
markAllAsReadForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: markAllAsRead.url(options),
    method: 'post',
});

markAllAsRead.form = markAllAsReadForm;

const ClientNotificationController = { index, markAsRead, markAllAsRead };

export default ClientNotificationController;
