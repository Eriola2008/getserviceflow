import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/notifications',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NotificationController::index
 * @see app/Http/Controllers/NotificationController.php:19
 * @route '/notifications'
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
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
export const page = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: page.url(options),
    method: 'get',
});

page.definition = {
    methods: ['get', 'head'],
    url: '/notifications/history',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
page.url = (options?: RouteQueryOptions) => {
    return page.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
page.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: page.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
page.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: page.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
const pageForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: page.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
pageForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: page.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\NotificationController::page
 * @see app/Http/Controllers/NotificationController.php:46
 * @route '/notifications/history'
 */
pageForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: page.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

page.form = pageForm;

/**
 * @see \App\Http\Controllers\NotificationController::read
 * @see app/Http/Controllers/NotificationController.php:67
 * @route '/notifications/{notification}/read'
 */
export const read = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: read.url(args, options),
    method: 'post',
});

read.definition = {
    methods: ['post'],
    url: '/notifications/{notification}/read',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\NotificationController::read
 * @see app/Http/Controllers/NotificationController.php:67
 * @route '/notifications/{notification}/read'
 */
read.url = (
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
        read.definition.url
            .replace('{notification}', parsedArgs.notification.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\NotificationController::read
 * @see app/Http/Controllers/NotificationController.php:67
 * @route '/notifications/{notification}/read'
 */
read.post = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: read.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NotificationController::read
 * @see app/Http/Controllers/NotificationController.php:67
 * @route '/notifications/{notification}/read'
 */
const readForm = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: read.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NotificationController::read
 * @see app/Http/Controllers/NotificationController.php:67
 * @route '/notifications/{notification}/read'
 */
readForm.post = (
    args:
        | { notification: string | number }
        | [notification: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: read.url(args, options),
    method: 'post',
});

read.form = readForm;

/**
 * @see \App\Http\Controllers\NotificationController::readAll
 * @see app/Http/Controllers/NotificationController.php:74
 * @route '/notifications/read-all'
 */
export const readAll = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: readAll.url(options),
    method: 'post',
});

readAll.definition = {
    methods: ['post'],
    url: '/notifications/read-all',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\NotificationController::readAll
 * @see app/Http/Controllers/NotificationController.php:74
 * @route '/notifications/read-all'
 */
readAll.url = (options?: RouteQueryOptions) => {
    return readAll.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\NotificationController::readAll
 * @see app/Http/Controllers/NotificationController.php:74
 * @route '/notifications/read-all'
 */
readAll.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: readAll.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NotificationController::readAll
 * @see app/Http/Controllers/NotificationController.php:74
 * @route '/notifications/read-all'
 */
const readAllForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: readAll.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\NotificationController::readAll
 * @see app/Http/Controllers/NotificationController.php:74
 * @route '/notifications/read-all'
 */
readAllForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: readAll.url(options),
    method: 'post',
});

readAll.form = readAllForm;

const notifications = {
    index: Object.assign(index, index),
    page: Object.assign(page, page),
    read: Object.assign(read, read),
    readAll: Object.assign(readAll, readAll),
};

export default notifications;
