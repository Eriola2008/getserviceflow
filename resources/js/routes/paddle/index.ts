import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\PaddleWebhookController::webhook
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
export const webhook = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: webhook.url(options),
    method: 'post',
});

webhook.definition = {
    methods: ['post'],
    url: '/paddle/webhook',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PaddleWebhookController::webhook
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
webhook.url = (options?: RouteQueryOptions) => {
    return webhook.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PaddleWebhookController::webhook
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
webhook.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: webhook.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaddleWebhookController::webhook
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
const webhookForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: webhook.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaddleWebhookController::webhook
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
webhookForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: webhook.url(options),
    method: 'post',
});

webhook.form = webhookForm;

const paddle = {
    webhook: Object.assign(webhook, webhook),
};

export default paddle;
