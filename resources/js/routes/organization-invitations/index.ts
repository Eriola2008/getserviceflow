import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/organization/invitations',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
 */
const indexForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
 */
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::index
 * @see app/Http/Controllers/OrganizationInvitationController.php:22
 * @route '/organization/invitations'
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
 * @see \App\Http\Controllers\OrganizationInvitationController::store
 * @see app/Http/Controllers/OrganizationInvitationController.php:31
 * @route '/organization/invitations'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/organization/invitations',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::store
 * @see app/Http/Controllers/OrganizationInvitationController.php:31
 * @route '/organization/invitations'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::store
 * @see app/Http/Controllers/OrganizationInvitationController.php:31
 * @route '/organization/invitations'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::store
 * @see app/Http/Controllers/OrganizationInvitationController.php:31
 * @route '/organization/invitations'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::store
 * @see app/Http/Controllers/OrganizationInvitationController.php:31
 * @route '/organization/invitations'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::resend
 * @see app/Http/Controllers/OrganizationInvitationController.php:52
 * @route '/organization/invitations/{invitation}/resend'
 */
export const resend = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resend.url(args, options),
    method: 'post',
});

resend.definition = {
    methods: ['post'],
    url: '/organization/invitations/{invitation}/resend',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::resend
 * @see app/Http/Controllers/OrganizationInvitationController.php:52
 * @route '/organization/invitations/{invitation}/resend'
 */
resend.url = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { invitation: args };
    }

    if (Array.isArray(args)) {
        args = {
            invitation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        invitation: args.invitation,
    };

    return (
        resend.definition.url
            .replace('{invitation}', parsedArgs.invitation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::resend
 * @see app/Http/Controllers/OrganizationInvitationController.php:52
 * @route '/organization/invitations/{invitation}/resend'
 */
resend.post = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: resend.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::resend
 * @see app/Http/Controllers/OrganizationInvitationController.php:52
 * @route '/organization/invitations/{invitation}/resend'
 */
const resendForm = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resend.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::resend
 * @see app/Http/Controllers/OrganizationInvitationController.php:52
 * @route '/organization/invitations/{invitation}/resend'
 */
resendForm.post = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: resend.url(args, options),
    method: 'post',
});

resend.form = resendForm;

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::destroy
 * @see app/Http/Controllers/OrganizationInvitationController.php:63
 * @route '/organization/invitations/{invitation}'
 */
export const destroy = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/organization/invitations/{invitation}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::destroy
 * @see app/Http/Controllers/OrganizationInvitationController.php:63
 * @route '/organization/invitations/{invitation}'
 */
destroy.url = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { invitation: args };
    }

    if (Array.isArray(args)) {
        args = {
            invitation: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        invitation: args.invitation,
    };

    return (
        destroy.definition.url
            .replace('{invitation}', parsedArgs.invitation.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::destroy
 * @see app/Http/Controllers/OrganizationInvitationController.php:63
 * @route '/organization/invitations/{invitation}'
 */
destroy.delete = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::destroy
 * @see app/Http/Controllers/OrganizationInvitationController.php:63
 * @route '/organization/invitations/{invitation}'
 */
const destroyForm = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationInvitationController::destroy
 * @see app/Http/Controllers/OrganizationInvitationController.php:63
 * @route '/organization/invitations/{invitation}'
 */
destroyForm.delete = (
    args:
        | { invitation: string | number }
        | [invitation: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

destroy.form = destroyForm;

const organizationInvitations = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    resend: Object.assign(resend, resend),
    destroy: Object.assign(destroy, destroy),
};

export default organizationInvitations;
