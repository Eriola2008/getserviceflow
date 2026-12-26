import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../wayfinder';
import loginDf2c2a from './login';
import register from './register';
import invitations from './invitations';
import appointments from './appointments';
import appointmentRequests from './appointment-requests';
import contracts from './contracts';
import invoices from './invoices';
import messages from './messages';
import conversations from './conversations';
import profile from './profile';
import notifications from './notifications';
import pushSubscriptions from './push-subscriptions';
/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
export const login = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: login.url(options),
    method: 'get',
});

login.definition = {
    methods: ['get', 'head'],
    url: '/client/login',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
login.url = (options?: RouteQueryOptions) => {
    return login.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
login.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: login.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
login.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: login.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
const loginForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: login.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
loginForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: login.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::login
 * @see app/Http/Controllers/Client/ClientAuthController.php:27
 * @route '/client/login'
 */
loginForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: login.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

login.form = loginForm;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::logout
 * @see app/Http/Controllers/Client/ClientAuthController.php:50
 * @route '/client/logout'
 */
export const logout = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
});

logout.definition = {
    methods: ['post'],
    url: '/client/logout',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::logout
 * @see app/Http/Controllers/Client/ClientAuthController.php:50
 * @route '/client/logout'
 */
logout.url = (options?: RouteQueryOptions) => {
    return logout.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::logout
 * @see app/Http/Controllers/Client/ClientAuthController.php:50
 * @route '/client/logout'
 */
logout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::logout
 * @see app/Http/Controllers/Client/ClientAuthController.php:50
 * @route '/client/logout'
 */
const logoutForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: logout.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Client\ClientAuthController::logout
 * @see app/Http/Controllers/Client/ClientAuthController.php:50
 * @route '/client/logout'
 */
logoutForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: logout.url(options),
    method: 'post',
});

logout.form = logoutForm;

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
export const dashboard = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
});

dashboard.definition = {
    methods: ['get', 'head'],
    url: '/client',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
dashboard.url = (options?: RouteQueryOptions) => {
    return dashboard.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
dashboard.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
dashboard.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboard.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
const dashboardForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
dashboardForm.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Client\ClientDashboardController::dashboard
 * @see app/Http/Controllers/Client/ClientDashboardController.php:31
 * @route '/client'
 */
dashboardForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: dashboard.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

dashboard.form = dashboardForm;

const client = {
    login: Object.assign(login, loginDf2c2a),
    register: Object.assign(register, register),
    invitations: Object.assign(invitations, invitations),
    logout: Object.assign(logout, logout),
    dashboard: Object.assign(dashboard, dashboard),
    appointments: Object.assign(appointments, appointments),
    appointmentRequests: Object.assign(
        appointmentRequests,
        appointmentRequests,
    ),
    contracts: Object.assign(contracts, contracts),
    invoices: Object.assign(invoices, invoices),
    messages: Object.assign(messages, messages),
    conversations: Object.assign(conversations, conversations),
    profile: Object.assign(profile, profile),
    notifications: Object.assign(notifications, notifications),
    pushSubscriptions: Object.assign(pushSubscriptions, pushSubscriptions),
};

export default client;
