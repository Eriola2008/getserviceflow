import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../../wayfinder';
/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
export const create = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

create.definition = {
    methods: ['get', 'head'],
    url: '/organization/plan',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
const createForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::create
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:29
 * @route '/organization/plan'
 */
createForm.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: create.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

create.form = createForm;

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::store
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:47
 * @route '/organization/plan'
 */
export const store = (
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/organization/plan',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::store
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:47
 * @route '/organization/plan'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options);
};

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::store
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:47
 * @route '/organization/plan'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::store
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:47
 * @route '/organization/plan'
 */
const storeForm = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\SubscriptionPlanSelectionController::store
 * @see app/Http/Controllers/SubscriptionPlanSelectionController.php:47
 * @route '/organization/plan'
 */
storeForm.post = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
});

store.form = storeForm;

const plan = {
    create: Object.assign(create, create),
    store: Object.assign(store, store),
};

export default plan;
