import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/client/appointment-requests/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::create
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:17
* @route '/client/appointment-requests/create'
*/
createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

create.form = createForm

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:30
* @route '/client/appointment-requests'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/client/appointment-requests',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:30
* @route '/client/appointment-requests'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:30
* @route '/client/appointment-requests'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:30
* @route '/client/appointment-requests'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentRequestController::store
* @see app/Http/Controllers/Client/ClientAppointmentRequestController.php:30
* @route '/client/appointment-requests'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const appointmentRequests = {
    create: Object.assign(create, create),
    store: Object.assign(store, store),
}

export default appointmentRequests