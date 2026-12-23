import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/client/appointments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Client\ClientAppointmentController::index
* @see app/Http/Controllers/Client/ClientAppointmentController.php:12
* @route '/client/appointments'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

const ClientAppointmentController = { index }

export default ClientAppointmentController