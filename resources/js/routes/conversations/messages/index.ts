import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../wayfinder';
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

const messages = {
    store: Object.assign(store, store),
};

export default messages;
