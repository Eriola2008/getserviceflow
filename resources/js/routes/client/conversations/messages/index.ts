import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../../../wayfinder';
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

const messages = {
    store: Object.assign(store, store),
};

export default messages;
