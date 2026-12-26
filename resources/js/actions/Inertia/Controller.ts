import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
} from './../../wayfinder';
/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
const Controller980bb49ee7ae63891f1d891d2fbcf1c9 = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controller980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'get',
});

Controller980bb49ee7ae63891f1d891d2fbcf1c9.definition = {
    methods: ['get', 'head'],
    url: '/',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
Controller980bb49ee7ae63891f1d891d2fbcf1c9.url = (
    options?: RouteQueryOptions,
) => {
    return (
        Controller980bb49ee7ae63891f1d891d2fbcf1c9.definition.url +
        queryParams(options)
    );
};

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
Controller980bb49ee7ae63891f1d891d2fbcf1c9.get = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controller980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
Controller980bb49ee7ae63891f1d891d2fbcf1c9.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: Controller980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'head',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
const Controller980bb49ee7ae63891f1d891d2fbcf1c9Form = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
Controller980bb49ee7ae63891f1d891d2fbcf1c9Form.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/'
 */
Controller980bb49ee7ae63891f1d891d2fbcf1c9Form.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller980bb49ee7ae63891f1d891d2fbcf1c9.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

Controller980bb49ee7ae63891f1d891d2fbcf1c9.form =
    Controller980bb49ee7ae63891f1d891d2fbcf1c9Form;
/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
const Controllera6735397690d30570f358ff62fa3ef24 = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controllera6735397690d30570f358ff62fa3ef24.url(options),
    method: 'get',
});

Controllera6735397690d30570f358ff62fa3ef24.definition = {
    methods: ['get', 'head'],
    url: '/pricing',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
Controllera6735397690d30570f358ff62fa3ef24.url = (
    options?: RouteQueryOptions,
) => {
    return (
        Controllera6735397690d30570f358ff62fa3ef24.definition.url +
        queryParams(options)
    );
};

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
Controllera6735397690d30570f358ff62fa3ef24.get = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controllera6735397690d30570f358ff62fa3ef24.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
Controllera6735397690d30570f358ff62fa3ef24.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: Controllera6735397690d30570f358ff62fa3ef24.url(options),
    method: 'head',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
const Controllera6735397690d30570f358ff62fa3ef24Form = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllera6735397690d30570f358ff62fa3ef24.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
Controllera6735397690d30570f358ff62fa3ef24Form.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllera6735397690d30570f358ff62fa3ef24.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/pricing'
 */
Controllera6735397690d30570f358ff62fa3ef24Form.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllera6735397690d30570f358ff62fa3ef24.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

Controllera6735397690d30570f358ff62fa3ef24.form =
    Controllera6735397690d30570f358ff62fa3ef24Form;
/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
const Controllera2c058616aeb0c9393ca03a98bc05c02 = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controllera2c058616aeb0c9393ca03a98bc05c02.url(options),
    method: 'get',
});

Controllera2c058616aeb0c9393ca03a98bc05c02.definition = {
    methods: ['get', 'head'],
    url: '/privacy',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
Controllera2c058616aeb0c9393ca03a98bc05c02.url = (
    options?: RouteQueryOptions,
) => {
    return (
        Controllera2c058616aeb0c9393ca03a98bc05c02.definition.url +
        queryParams(options)
    );
};

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
Controllera2c058616aeb0c9393ca03a98bc05c02.get = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controllera2c058616aeb0c9393ca03a98bc05c02.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
Controllera2c058616aeb0c9393ca03a98bc05c02.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: Controllera2c058616aeb0c9393ca03a98bc05c02.url(options),
    method: 'head',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
const Controllera2c058616aeb0c9393ca03a98bc05c02Form = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllera2c058616aeb0c9393ca03a98bc05c02.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
Controllera2c058616aeb0c9393ca03a98bc05c02Form.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllera2c058616aeb0c9393ca03a98bc05c02.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/privacy'
 */
Controllera2c058616aeb0c9393ca03a98bc05c02Form.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllera2c058616aeb0c9393ca03a98bc05c02.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

Controllera2c058616aeb0c9393ca03a98bc05c02.form =
    Controllera2c058616aeb0c9393ca03a98bc05c02Form;
/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
const Controller619dc3a99425f668ea9cab64e6648cb4 = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controller619dc3a99425f668ea9cab64e6648cb4.url(options),
    method: 'get',
});

Controller619dc3a99425f668ea9cab64e6648cb4.definition = {
    methods: ['get', 'head'],
    url: '/terms',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
Controller619dc3a99425f668ea9cab64e6648cb4.url = (
    options?: RouteQueryOptions,
) => {
    return (
        Controller619dc3a99425f668ea9cab64e6648cb4.definition.url +
        queryParams(options)
    );
};

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
Controller619dc3a99425f668ea9cab64e6648cb4.get = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controller619dc3a99425f668ea9cab64e6648cb4.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
Controller619dc3a99425f668ea9cab64e6648cb4.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: Controller619dc3a99425f668ea9cab64e6648cb4.url(options),
    method: 'head',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
const Controller619dc3a99425f668ea9cab64e6648cb4Form = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller619dc3a99425f668ea9cab64e6648cb4.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
Controller619dc3a99425f668ea9cab64e6648cb4Form.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller619dc3a99425f668ea9cab64e6648cb4.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/terms'
 */
Controller619dc3a99425f668ea9cab64e6648cb4Form.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller619dc3a99425f668ea9cab64e6648cb4.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

Controller619dc3a99425f668ea9cab64e6648cb4.form =
    Controller619dc3a99425f668ea9cab64e6648cb4Form;
/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
const Controller2a30c2c613056a9dff4a617944987f15 = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controller2a30c2c613056a9dff4a617944987f15.url(options),
    method: 'get',
});

Controller2a30c2c613056a9dff4a617944987f15.definition = {
    methods: ['get', 'head'],
    url: '/refund-policy',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
Controller2a30c2c613056a9dff4a617944987f15.url = (
    options?: RouteQueryOptions,
) => {
    return (
        Controller2a30c2c613056a9dff4a617944987f15.definition.url +
        queryParams(options)
    );
};

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
Controller2a30c2c613056a9dff4a617944987f15.get = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controller2a30c2c613056a9dff4a617944987f15.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
Controller2a30c2c613056a9dff4a617944987f15.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: Controller2a30c2c613056a9dff4a617944987f15.url(options),
    method: 'head',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
const Controller2a30c2c613056a9dff4a617944987f15Form = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller2a30c2c613056a9dff4a617944987f15.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
Controller2a30c2c613056a9dff4a617944987f15Form.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller2a30c2c613056a9dff4a617944987f15.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/refund-policy'
 */
Controller2a30c2c613056a9dff4a617944987f15Form.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controller2a30c2c613056a9dff4a617944987f15.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

Controller2a30c2c613056a9dff4a617944987f15.form =
    Controller2a30c2c613056a9dff4a617944987f15Form;
/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
const Controllere19ee86e9cf603ce1a59a1ec5d21dec5 = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url(options),
    method: 'get',
});

Controllere19ee86e9cf603ce1a59a1ec5d21dec5.definition = {
    methods: ['get', 'head'],
    url: '/settings/appearance',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url = (
    options?: RouteQueryOptions,
) => {
    return (
        Controllere19ee86e9cf603ce1a59a1ec5d21dec5.definition.url +
        queryParams(options)
    );
};

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
Controllere19ee86e9cf603ce1a59a1ec5d21dec5.get = (
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
Controllere19ee86e9cf603ce1a59a1ec5d21dec5.head = (
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url(options),
    method: 'head',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
const Controllere19ee86e9cf603ce1a59a1ec5d21dec5Form = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
Controllere19ee86e9cf603ce1a59a1ec5d21dec5Form.get = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url(options),
    method: 'get',
});

/**
 * @see \Inertia\Controller::__invoke
 * @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
 * @route '/settings/appearance'
 */
Controllere19ee86e9cf603ce1a59a1ec5d21dec5Form.head = (
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: Controllere19ee86e9cf603ce1a59a1ec5d21dec5.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        },
    }),
    method: 'get',
});

Controllere19ee86e9cf603ce1a59a1ec5d21dec5.form =
    Controllere19ee86e9cf603ce1a59a1ec5d21dec5Form;

/**
 * Multiple routes resolve to \Inertia\Controller::Controller, so this export is a
 * dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
 * Call a specific route with `Controller['<key>'](...)`, or import the route by name from your
 * generated `routes/` directory.
 */
const Controller = {
    '/': Controller980bb49ee7ae63891f1d891d2fbcf1c9,
    '/pricing': Controllera6735397690d30570f358ff62fa3ef24,
    '/privacy': Controllera2c058616aeb0c9393ca03a98bc05c02,
    '/terms': Controller619dc3a99425f668ea9cab64e6648cb4,
    '/refund-policy': Controller2a30c2c613056a9dff4a617944987f15,
    '/settings/appearance': Controllere19ee86e9cf603ce1a59a1ec5d21dec5,
};

export default Controller;
