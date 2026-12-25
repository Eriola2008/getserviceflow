import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\PaddleWebhookController::handle
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
export const handle = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: handle.url(options),
    method: 'post',
});

handle.definition = {
    methods: ['post'],
    url: '/paddle/webhook',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\PaddleWebhookController::handle
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
handle.url = (options?: RouteQueryOptions) => {
    return handle.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\PaddleWebhookController::handle
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
handle.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: handle.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaddleWebhookController::handle
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
const handleForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: handle.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\PaddleWebhookController::handle
 * @see app/Http/Controllers/PaddleWebhookController.php:19
 * @route '/paddle/webhook'
 */
handleForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: handle.url(options),
    method: 'post',
});

handle.form = handleForm;

const PaddleWebhookController = { handle };

export default PaddleWebhookController;
