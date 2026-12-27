import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

edit.definition = {
    methods: ['get', 'head'],
    url: '/settings/mail-test',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Settings\MailTestController::edit
 * @see app/Http/Controllers/Settings/MailTestController.php:22
 * @route '/settings/mail-test'
 */
editForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

edit.form = editForm;

/**
 * @see \App\Http\Controllers\Settings\MailTestController::send
 * @see app/Http/Controllers/Settings/MailTestController.php:34
 * @route '/settings/mail-test'
 */
export const send = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: send.url(options),
    method: 'post',
});

send.definition = {
    methods: ['post'],
    url: '/settings/mail-test',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Settings\MailTestController::send
 * @see app/Http/Controllers/Settings/MailTestController.php:34
 * @route '/settings/mail-test'
 */
send.url = (options?: RouteQueryOptions) => {
    return send.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Settings\MailTestController::send
 * @see app/Http/Controllers/Settings/MailTestController.php:34
 * @route '/settings/mail-test'
 */
send.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: send.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Settings\MailTestController::send
 * @see app/Http/Controllers/Settings/MailTestController.php:34
 * @route '/settings/mail-test'
 */
const sendForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: send.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Settings\MailTestController::send
 * @see app/Http/Controllers/Settings/MailTestController.php:34
 * @route '/settings/mail-test'
 */
sendForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: send.url(options),
    method: 'post',
});

send.form = sendForm;

const mailTest = {
    edit: Object.assign(edit, edit),
    send: Object.assign(send, send),
};

export default mailTest;
