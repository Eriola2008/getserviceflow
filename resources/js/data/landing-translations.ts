export const LANDING_LANGUAGES = ['en'] as const;

export type LandingLanguage = (typeof LANDING_LANGUAGES)[number];

export const LANDING_LANGUAGE_STORAGE_KEY = 'serviceflow-landing-language';

export type LandingTrustItem = {
    label: string;
};

export type LandingNavLink = {
    label: string;
    href: string;
};

export type LandingFeatureIcon =
    | 'team'
    | 'organization'
    | 'clients'
    | 'scheduling'
    | 'contracts'
    | 'checklists'
    | 'photos'
    | 'reports'
    | 'invoices'
    | 'payments'
    | 'dashboard';

export type LandingFeatureItem = {
    icon: LandingFeatureIcon;
    title: string;
    description: string;
};

export type LandingBenefitItem = {
    title: string;
    description: string;
};

export type LandingServiceCardKey =
    | 'sofa'
    | 'carpet'
    | 'mattress'
    | 'rug'
    | 'windows'
    | 'house'
    | 'office'
    | 'car';

export type LandingServiceItem = {
    key: LandingServiceCardKey;
    title: string;
    description: string;
    alt: string;
};

export type LandingProductImageKey =
    | 'dashboard'
    | 'collaborators'
    | 'organization'
    | 'calendar';

export type LandingProductItem = {
    imageKey: LandingProductImageKey;
    title: string;
    description: string;
    alt: string;
};

export type LandingWorkflowStep = {
    title: string;
    description: string;
};

export type LandingFaqItem = {
    question: string;
    answer: string;
};

export type LandingProblemItem = {
    title: string;
    description: string;
};

export type LandingPlanFeatureRow = {
    label: string;
    starter: boolean;
    growth: boolean;
    pro: boolean;
};

export type LandingStrings = {
    meta: {
        title: string;
        description: string;
    };
    nav: {
        features: string;
        benefits: string;
        product: string;
        pricing: string;
        faq: string;
        login: string;
        signUp: string;
        clientPortal: string;
        dashboard: string;
        openMenu: string;
        closeMenu: string;
    };
    hero: {
        eyebrow: string;
        titleBefore: string;
        titleHighlight: string;
        titleAfter: string;
        description: string;
        primaryCta: string;
        secondaryCta: string;
        trust: LandingTrustItem[];
        heroPhotoAlt: string;
    };
    trust: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingBenefitItem[];
    };
    services: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingServiceItem[];
    };
    problems: {
        eyebrow: string;
        title: string;
        description: string;
        problems: LandingProblemItem[];
        solutionsTitle: string;
        solutions: LandingProblemItem[];
    };
    features: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingFeatureItem[];
    };
    benefits: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingBenefitItem[];
        allInOneNote: string;
    };
    product: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingProductItem[];
    };
    dashboardShowcase: {
        eyebrow: string;
        title: string;
        description: string;
        alt: string;
    };
    workflow: {
        eyebrow: string;
        title: string;
        description: string;
        steps: LandingWorkflowStep[];
    };
    pricing: {
        eyebrow: string;
        title: string;
        description: string;
        trialBadge: string;
        perMonth: string;
        employeesLabel: string;
        appointmentsLabel: string;
        unlimited: string;
        cta: string;
        durationLabels: { 1: string; 3: string; 6: string };
        billingCadenceLabels: { 1: string; 3: string; 6: string };
        billedOnceSuffix: string;
        comparePageCta: string;
        supportPrefix: string;
        featuresTitle: string;
        notIncludedTitle: string;
        starter: { tagline: string; notIncluded: string[] };
        growth: { tagline: string; badge: string; notIncluded: string[] };
        pro: { tagline: string; notIncluded: string[] };
        comparisonTitle: string;
        comparisonRows: LandingPlanFeatureRow[];
    };
    faq: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingFaqItem[];
    };
    mobile: {
        eyebrow: string;
        title: string;
        description: string;
        bullets: string[];
        screenshotAlt: string;
    };
    finalCta: {
        title: string;
        description: string;
        cta: string;
    };
    footer: {
        mission: string;
        productHeading: string;
        accountHeading: string;
        legalHeading: string;
        productLinks: LandingNavLink[];
        accountLinks: LandingNavLink[];
        legalLinks: LandingNavLink[];
        copyright: string;
        founderCredit: string;
    };
};

export const landingTranslations: Record<LandingLanguage, LandingStrings> = {
    en: {
        meta: {
            title: 'Cleaning business management software',
            description:
                'ServiceFlow helps professional cleaning companies manage clients, teams, schedules and jobs from one single platform.',
        },
        nav: {
            features: 'Features',
            benefits: 'Benefits',
            product: 'Product',
            pricing: 'Pricing',
            faq: 'FAQ',
            login: 'Log in',
            signUp: 'Sign up',
            clientPortal: 'Client portal',
            dashboard: 'Dashboard',
            openMenu: 'Open menu',
            closeMenu: 'Close menu',
        },
        hero: {
            eyebrow: 'Built for professional cleaning companies',
            titleBefore: 'Your cleaning business, finally',
            titleHighlight: 'organized',
            titleAfter: 'in one place.',
            description:
                'Manage your clients, your team, your schedules and your jobs from one single platform. Less mess, less forgotten tasks, more time to grow your business.',
            primaryCta: "I'm a cleaning business",
            secondaryCta: 'Client portal',
            trust: [
                { label: 'Team roles & permissions' },
                { label: 'One workspace per organization' },
                { label: 'Secure, isolated company data' },
            ],
            heroPhotoAlt:
                'A professional cleaner in uniform using an upholstery cleaning machine on a sofa in a bright, clean living room',
        },
        trust: {
            eyebrow: 'Why clients trust the job',
            title: 'Proof of work your clients can actually see',
            description:
                'Every job booked through ServiceFlow comes with the same four things a client looks for before trusting a cleaning company.',
            items: [
                {
                    title: 'Before/after photos',
                    description:
                        'Every employee documents the job with camera-only before and after photos, visible to you and the client.',
                },
                {
                    title: 'Clear invoicing',
                    description:
                        'A clean, itemized invoice for every job, with payment tracked from issued to paid.',
                },
                {
                    title: 'Direct chat',
                    description:
                        'Clients and your team message each other right on the job, no phone tag required.',
                },
                {
                    title: 'Live job tracking',
                    description:
                        'Clients see their job move from scheduled to in progress to completed, in real time.',
                },
            ],
        },
        services: {
            eyebrow: 'Every service you offer',
            title: 'Built for the jobs you actually do',
            description:
                'From a single sofa to a full office, ServiceFlow keeps every service you offer — and its proof of work — organized in one place.',
            items: [
                {
                    key: 'sofa',
                    title: 'Sofa & upholstery',
                    description:
                        'Deep cleaning for sofas, armchairs and upholstered furniture.',
                    alt: 'A vacuum tool cleaning the cushion of an upholstered sofa',
                },
                {
                    key: 'rug',
                    title: 'Rug cleaning',
                    description:
                        'Careful cleaning for area rugs of every size and fabric.',
                    alt: 'A vacuum cleaner on a patterned area rug',
                },
                {
                    key: 'windows',
                    title: 'Window cleaning',
                    description:
                        'Streak-free interior and exterior window cleaning.',
                    alt: 'A professional cleaning a large glass door with a squeegee pole',
                },
                {
                    key: 'house',
                    title: 'House & apartment cleaning',
                    description:
                        'Full-home cleaning, from a quick refresh to a deep clean.',
                    alt: 'Two professionals cleaning the inside of a bright modern home',
                },
                {
                    key: 'car',
                    title: 'Car interior cleaning',
                    description:
                        'Vacuuming, wiping and detailing for a spotless interior.',
                    alt: 'A professional cleaning tool deep-cleaning a car seat',
                },
                {
                    key: 'carpet',
                    title: 'Carpet cleaning',
                    description:
                        'Steam and deep-clean carpets to lift stains and odors.',
                    alt: 'A professional steam cleaning a carpet',
                },
                {
                    key: 'mattress',
                    title: 'Mattress cleaning',
                    description:
                        'Sanitize and deep-clean mattresses for a healthier home.',
                    alt: 'A professional cleaning a mattress',
                },
                {
                    key: 'office',
                    title: 'Office cleaning',
                    description:
                        'Keep commercial spaces spotless on a schedule that fits your business.',
                    alt: 'A professional cleaning an office space',
                },
            ],
        },
        problems: {
            eyebrow: 'The problem with running on spreadsheets',
            title: 'Cleaning businesses don’t lose clients — they lose track of them',
            description:
                'Most cleaning companies still run on a mix of Excel, text messages and paper notebooks. It works, until it doesn’t.',
            problems: [
                {
                    title: 'Missed or double-booked jobs',
                    description:
                        'Schedules live in someone’s head or a shared spreadsheet, so conflicts and no-shows only get caught after the client calls.',
                },
                {
                    title: 'No proof of work',
                    description:
                        'Without before/after photos or a report, a client dispute over quality comes down to he-said-she-said.',
                },
                {
                    title: 'Invoices that fall through the cracks',
                    description:
                        'Completed jobs don’t automatically turn into invoices, so unpaid work piles up unnoticed.',
                },
                {
                    title: 'No visibility for the owner',
                    description:
                        'Without a single dashboard, knowing who’s working today or how much revenue came in this month means digging through messages.',
                },
            ],
            solutionsTitle: 'How ServiceFlow fixes it',
            solutions: [
                {
                    title: 'One shared calendar',
                    description:
                        'Every job, every assignment, visible to the right person — no double-booking.',
                },
                {
                    title: 'Required before/after photos',
                    description:
                        'Every completed job is documented automatically, with checklists and a report.',
                },
                {
                    title: 'Invoicing tied to the job',
                    description:
                        'Issue an invoice straight from a completed job and track every payment.',
                },
                {
                    title: 'One dashboard for everything',
                    description:
                        'Team activity, upcoming jobs and revenue, in one place the moment you sign in.',
                },
            ],
        },
        features: {
            eyebrow: 'Everything your cleaning business needs',
            title: 'One platform for your whole cleaning business',
            description:
                'From your first client to your last invoice, ServiceFlow covers the full day-to-day of running a cleaning company.',
            items: [
                {
                    icon: 'clients',
                    title: 'Clients',
                    description:
                        'Keep every customer’s contact details, address and history in one searchable place.',
                },
                {
                    icon: 'team',
                    title: 'Team members',
                    description:
                        'Invite your collaborators, assign clear roles — owner, manager, employee — and keep control over who can do what.',
                },
                {
                    icon: 'scheduling',
                    title: 'Scheduling & calendar',
                    description:
                        'Plan every job on a clear calendar, assign it to the right collaborator, and track it from scheduled to completed.',
                },
                {
                    icon: 'contracts',
                    title: 'Services & contracts',
                    description:
                        'Define your service catalog and set up recurring contracts that generate upcoming jobs automatically.',
                },
                {
                    icon: 'checklists',
                    title: 'Checklists',
                    description:
                        'Build reusable checklists so every job meets the same quality standard, every time.',
                },
                {
                    icon: 'photos',
                    title: 'Before & after photos',
                    description:
                        'Every completed job is documented with required before and after photos — clear proof of work for you and your client.',
                },
                {
                    icon: 'reports',
                    title: 'Job reports',
                    description:
                        'Collect a complete completion report for every job, checklist results and photos included.',
                },
                {
                    icon: 'invoices',
                    title: 'Invoices',
                    description:
                        'Create invoices from completed jobs and track their status from issued to paid.',
                },
                {
                    icon: 'payments',
                    title: 'Payments',
                    description:
                        'Record payments against your invoices and always know what’s outstanding.',
                },
                {
                    icon: 'dashboard',
                    title: 'Dashboard',
                    description:
                        'See your team activity, upcoming jobs and revenue at a glance, the moment you sign in.',
                },
                {
                    icon: 'organization',
                    title: 'Organization',
                    description:
                        "Manage your company's core information — timezone, country, locations — in one dedicated, secure space.",
                },
            ],
        },
        benefits: {
            eyebrow: 'Why cleaning companies choose ServiceFlow',
            title: 'Less chasing, more running your business',
            description:
                'ServiceFlow replaces scattered spreadsheets, text messages and paper notebooks with one organized space for your team.',
            items: [
                {
                    title: 'Everything in one place',
                    description:
                        'Your team and your organization’s information live in a single, organized workspace instead of scattered spreadsheets and chat threads.',
                },
                {
                    title: 'Clear roles for your team',
                    description:
                        'Owners, managers and employees each see exactly what they’re supposed to, so responsibilities stay clear as your team grows.',
                },
                {
                    title: 'Your company data stays yours',
                    description:
                        'Each organization has its own secure, separate workspace — your business information is never mixed with anyone else’s.',
                },
                {
                    title: 'Faster onboarding',
                    description:
                        'Invite a new collaborator by email in seconds and get them set up with the right role from day one.',
                },
            ],
            allInOneNote:
                'Clients, scheduling, contracts, checklists, photo proof, reports, invoices and payments are already built in — your whole business runs from the same place today.',
        },
        product: {
            eyebrow: 'See it for yourself',
            title: 'A real look at ServiceFlow',
            description:
                'These are actual screens from the product, not mockups.',
            items: [
                {
                    imageKey: 'dashboard',
                    title: 'Dashboard',
                    description:
                        'A clear overview of your organization: team activity, pending invitations, unpaid invoices and revenue collected this month.',
                    alt: 'ServiceFlow dashboard showing active team members, pending invitations, unpaid invoices and monthly revenue',
                },
                {
                    imageKey: 'collaborators',
                    title: 'Team management',
                    description:
                        'See every collaborator, their role and their status, and invite new ones in a couple of clicks.',
                    alt: 'ServiceFlow team members page listing collaborators, their roles and pending invitations',
                },
                {
                    imageKey: 'organization',
                    title: 'Organization settings',
                    description:
                        'Keep your company’s core information accurate and up to date.',
                    alt: 'ServiceFlow organization settings page with company details',
                },
                {
                    imageKey: 'calendar',
                    title: 'Scheduling calendar',
                    description:
                        'Every job on a month, week or day view, filterable by team member and status.',
                    alt: 'ServiceFlow calendar showing jobs scheduled across a month for a cleaning company',
                },
            ],
        },
        workflow: {
            eyebrow: 'How it works',
            title: 'From a scheduled job to a paid invoice',
            description:
                'Here is exactly how a cleaning company runs a job with ServiceFlow, start to finish.',
            steps: [
                {
                    title: 'Set up your clients, services & team',
                    description:
                        'Create your organization, invite your collaborators and add your clients, your service catalog and your recurring contracts.',
                },
                {
                    title: 'Schedule & assign the job',
                    description:
                        'Plan the job on your calendar — on its own or generated automatically from a recurring contract — and assign it to a collaborator.',
                },
                {
                    title: 'Complete it with proof',
                    description:
                        'Your team confirms, starts and completes the job, checking off the checklist and capturing required before/after photos along the way.',
                },
                {
                    title: 'Report, invoice & get paid',
                    description:
                        'A completion report is collected automatically, then you invoice the client and record the payment once it’s settled.',
                },
            ],
        },
        dashboardShowcase: {
            eyebrow: 'Your daily starting point',
            title: 'Everything important, on one screen',
            description:
                'The dashboard is the first thing you see when you sign in: who’s active on your team, which invoices are still unpaid, and how much revenue came in this month.',
            alt: 'ServiceFlow dashboard showing active team members, pending invitations, unpaid invoices and monthly revenue',
        },
        pricing: {
            eyebrow: 'Simple, transparent pricing',
            title: 'A plan for every stage of your business',
            description: 'No annual contract, no setup fee.',
            trialBadge: '14-day free trial — no card required',
            perMonth: '/ month',
            employeesLabel: 'employees',
            appointmentsLabel: 'jobs / month',
            unlimited: 'Unlimited',
            cta: 'Start my free trial',
            durationLabels: { 1: '1 month', 3: '3 months', 6: '6 months' },
            billingCadenceLabels: {
                1: 'Billed monthly. Cancel anytime.',
                3: 'Billed every 3 months. Cancel anytime.',
                6: 'Billed every 6 months. Cancel anytime.',
            },
            billedOnceSuffix: 'billed once',
            comparePageCta: 'Compare all plans',
            supportPrefix: 'Support',
            featuresTitle: 'Included',
            notIncludedTitle: 'Not included',
            starter: {
                tagline: 'For small teams just getting started.',
                notIncluded: ['Financial dashboard', 'WhatsApp support'],
            },
            growth: {
                tagline: 'Our most popular plan, for growing teams.',
                badge: 'Most popular',
                notIncluded: ['Full reports'],
            },
            pro: {
                tagline: 'For larger teams with no limits.',
                notIncluded: [],
            },
            comparisonTitle: 'Compare plans in detail',
            comparisonRows: [
                {
                    label: 'Calendar & scheduling',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Required before/after photos',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                { label: 'Checklists', starter: true, growth: true, pro: true },
                {
                    label: 'Email notifications',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Financial dashboard',
                    starter: false,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Full reports',
                    starter: false,
                    growth: false,
                    pro: true,
                },
                {
                    label: 'Email support (48h)',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'WhatsApp support (24h)',
                    starter: false,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Priority WhatsApp support (2h)',
                    starter: false,
                    growth: false,
                    pro: true,
                },
            ],
        },
        faq: {
            eyebrow: 'Questions & answers',
            title: 'Frequently asked questions',
            description: 'Everything you need to know before getting started.',
            items: [
                {
                    question: 'Who is ServiceFlow for?',
                    answer: 'ServiceFlow is built for professional cleaning companies that want to organize their clients, their team and their day-to-day operations from one place instead of spreadsheets, text messages and paper notebooks.',
                },
                {
                    question: 'What can I manage with ServiceFlow?',
                    answer: 'Your whole day-to-day: clients, your team and their roles, your service catalog and recurring contracts, scheduling and job completion with checklists and required before/after photos, completion reports, invoices and payments — all from one dashboard.',
                },
                {
                    question: 'Can I invite my team?',
                    answer: 'Yes. As an owner or manager, you can invite collaborators by email, assign them a role, and manage their status. Invitations expire automatically after a set period if not accepted.',
                },
                {
                    question: 'Is my business data protected?',
                    answer: 'Yes. Each organization has its own secure, separate workspace. Your clients, your team and your company information are never mixed with those of another business using ServiceFlow.',
                },
                {
                    question: 'Can I use ServiceFlow on my phone?',
                    answer: 'Yes. ServiceFlow works directly in your phone’s web browser — there is nothing to install. The interface automatically adapts to smaller screens.',
                },
                {
                    question: 'How do I create my organization?',
                    answer: 'Sign up for a ServiceFlow account, then create your organization in a few steps. You are automatically set as the owner, and you can start inviting your team right away.',
                },
            ],
        },
        mobile: {
            eyebrow: 'Works on the go',
            title: 'Your workspace, right in your phone’s browser',
            description:
                'ServiceFlow runs directly in your phone’s web browser — there is no separate app to install. The same screens you use on desktop adapt automatically to a smaller screen.',
            bullets: [
                'Check your dashboard from anywhere',
                'Manage your team on the go',
                'No native app or install required — just open your browser',
            ],
            screenshotAlt:
                'ServiceFlow dashboard displayed on a phone-sized browser screen',
        },
        finalCta: {
            title: 'Ready to better organize your cleaning business?',
            description:
                'Create your organization and invite your team in a few minutes.',
            cta: 'Discover ServiceFlow',
        },
        footer: {
            mission:
                'ServiceFlow is the all-in-one software platform that helps professional cleaning companies organize their clients, their team and their day-to-day operations in one place.',
            productHeading: 'Product',
            accountHeading: 'Account',
            productLinks: [
                { label: 'Features', href: '/#features' },
                { label: 'Benefits', href: '/#benefits' },
                { label: 'Product', href: '/#product' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'FAQ', href: '/#faq' },
                { label: 'Contact', href: '/#contact' },
            ],
            accountLinks: [
                { label: 'Log in', href: '/login' },
                { label: 'Sign up', href: '/register' },
            ],
            legalHeading: 'Legal',
            legalLinks: [
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Refund Policy', href: '/refund-policy' },
            ],
            copyright: 'ServiceFlow. All rights reserved.',
            founderCredit: 'Founded by Abiola Romdone Eriola',
        },
    },
};
