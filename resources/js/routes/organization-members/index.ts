import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\OrganizationMemberController::updateRole
 * @see app/Http/Controllers/OrganizationMemberController.php:69
 * @route '/organization/members/{member}/role'
 */
export const updateRole = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateRole.url(args, options),
    method: 'patch',
});

updateRole.definition = {
    methods: ['patch'],
    url: '/organization/members/{member}/role',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\OrganizationMemberController::updateRole
 * @see app/Http/Controllers/OrganizationMemberController.php:69
 * @route '/organization/members/{member}/role'
 */
updateRole.url = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { member: args };
    }

    if (Array.isArray(args)) {
        args = {
            member: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        member: args.member,
    };

    return (
        updateRole.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\OrganizationMemberController::updateRole
 * @see app/Http/Controllers/OrganizationMemberController.php:69
 * @route '/organization/members/{member}/role'
 */
updateRole.patch = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: updateRole.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::updateRole
 * @see app/Http/Controllers/OrganizationMemberController.php:69
 * @route '/organization/members/{member}/role'
 */
const updateRoleForm = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateRole.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::updateRole
 * @see app/Http/Controllers/OrganizationMemberController.php:69
 * @route '/organization/members/{member}/role'
 */
updateRoleForm.patch = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: updateRole.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'post',
});

updateRole.form = updateRoleForm;

/**
 * @see \App\Http\Controllers\OrganizationMemberController::deactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:87
 * @route '/organization/members/{member}/deactivate'
 */
export const deactivate = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: deactivate.url(args, options),
    method: 'post',
});

deactivate.definition = {
    methods: ['post'],
    url: '/organization/members/{member}/deactivate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\OrganizationMemberController::deactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:87
 * @route '/organization/members/{member}/deactivate'
 */
deactivate.url = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { member: args };
    }

    if (Array.isArray(args)) {
        args = {
            member: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        member: args.member,
    };

    return (
        deactivate.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\OrganizationMemberController::deactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:87
 * @route '/organization/members/{member}/deactivate'
 */
deactivate.post = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: deactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::deactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:87
 * @route '/organization/members/{member}/deactivate'
 */
const deactivateForm = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: deactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::deactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:87
 * @route '/organization/members/{member}/deactivate'
 */
deactivateForm.post = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: deactivate.url(args, options),
    method: 'post',
});

deactivate.form = deactivateForm;

/**
 * @see \App\Http\Controllers\OrganizationMemberController::reactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:104
 * @route '/organization/members/{member}/reactivate'
 */
export const reactivate = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reactivate.url(args, options),
    method: 'post',
});

reactivate.definition = {
    methods: ['post'],
    url: '/organization/members/{member}/reactivate',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\OrganizationMemberController::reactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:104
 * @route '/organization/members/{member}/reactivate'
 */
reactivate.url = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { member: args };
    }

    if (Array.isArray(args)) {
        args = {
            member: args[0],
        };
    }

    args = applyUrlDefaults(args);

    const parsedArgs = {
        member: args.member,
    };

    return (
        reactivate.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\OrganizationMemberController::reactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:104
 * @route '/organization/members/{member}/reactivate'
 */
reactivate.post = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: reactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::reactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:104
 * @route '/organization/members/{member}/reactivate'
 */
const reactivateForm = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reactivate.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\OrganizationMemberController::reactivate
 * @see app/Http/Controllers/OrganizationMemberController.php:104
 * @route '/organization/members/{member}/reactivate'
 */
reactivateForm.post = (
    args:
        | { member: string | number }
        | [member: string | number]
        | string
        | number,
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: reactivate.url(args, options),
    method: 'post',
});

reactivate.form = reactivateForm;

const organizationMembers = {
    updateRole: Object.assign(updateRole, updateRole),
    deactivate: Object.assign(deactivate, deactivate),
    reactivate: Object.assign(reactivate, reactivate),
};

export default organizationMembers;
