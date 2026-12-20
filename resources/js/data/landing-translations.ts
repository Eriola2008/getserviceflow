export const LANDING_LANGUAGES = ['en', 'fr'] as const;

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
    | 'dashboard'
    | 'notifications'
    | 'quotes'
    | 'automation';

export type LandingFeatureItem = {
    icon: LandingFeatureIcon;
    title: string;
    description: string;
    available: boolean;
};

export type LandingBenefitItem = {
    title: string;
    description: string;
};

export type LandingProductImageKey = 'dashboard' | 'collaborators' | 'organization' | 'calendar';

export type LandingProductItem = {
    imageKey: LandingProductImageKey;
    title: string;
    description: string;
    alt: string;
};

export type LandingWorkflowStep = {
    title: string;
    description: string;
    available: boolean;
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
        screenshotAlt: string;
    };
    trust: {
        items: LandingBenefitItem[];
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
        comingSoonBadge: string;
        items: LandingFeatureItem[];
    };
    benefits: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingBenefitItem[];
        roadmapNote: string;
        photoAlt: string;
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
    };
    workflow: {
        eyebrow: string;
        title: string;
        description: string;
        steps: LandingWorkflowStep[];
        photoAlt: string;
    };
    comingSoon: {
        eyebrow: string;
        title: string;
        description: string;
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
        indicativePrice: string;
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
        photoAlt: string;
    };
    footer: {
        mission: string;
        productHeading: string;
        accountHeading: string;
        productLinks: LandingNavLink[];
        accountLinks: LandingNavLink[];
        copyright: string;
    };
};

export const landingTranslations: Record<LandingLanguage, LandingStrings> = {
    en: {
        meta: {
            title: 'ServiceFlow — Cleaning business management software',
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
            primaryCta: 'Discover ServiceFlow',
            secondaryCta: 'Log in',
            trust: [
                { label: 'Team roles & permissions' },
                { label: 'One workspace per organization' },
                { label: 'Secure, isolated company data' },
            ],
            screenshotAlt: 'ServiceFlow dashboard showing active team members, pending invitations, unpaid invoices and monthly revenue',
        },
        trust: {
            items: [
                {
                    title: 'Role-based access',
                    description: 'Owners, managers and employees each get exactly the access their role allows.',
                },
                {
                    title: 'Isolated company workspace',
                    description:
                        'Your organization’s data lives in its own secure space, never shared with other companies.',
                },
                {
                    title: 'Invitations that expire automatically',
                    description:
                        'Unused invitations expire on their own, so access never lingers longer than it should.',
                },
                {
                    title: 'Two-factor authentication & passkeys',
                    description:
                        'Sign in safely with an authenticator app or a passkey, in addition to your password.',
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
                    description: 'Every job, every assignment, visible to the right person — no double-booking.',
                },
                {
                    title: 'Required before/after photos',
                    description: 'Every completed job is documented automatically, with checklists and a report.',
                },
                {
                    title: 'Invoicing tied to the job',
                    description: 'Issue an invoice straight from a completed job and track every payment.',
                },
                {
                    title: 'One dashboard for everything',
                    description: 'Team activity, upcoming jobs and revenue, in one place the moment you sign in.',
                },
            ],
        },
        features: {
            eyebrow: 'Everything your cleaning business needs',
            title: 'One platform for your whole cleaning business',
            description:
                'From your first client to your last invoice, ServiceFlow covers the full day-to-day of running a cleaning company.',
            comingSoonBadge: 'Coming soon',
            items: [
                {
                    icon: 'clients',
                    title: 'Clients',
                    description:
                        'Keep every customer’s contact details, address and history in one searchable place.',
                    available: true,
                },
                {
                    icon: 'team',
                    title: 'Team members',
                    description:
                        'Invite your collaborators, assign clear roles — owner, manager, employee — and keep control over who can do what.',
                    available: true,
                },
                {
                    icon: 'scheduling',
                    title: 'Scheduling & calendar',
                    description:
                        'Plan every job on a clear calendar, assign it to the right collaborator, and track it from scheduled to completed.',
                    available: true,
                },
                {
                    icon: 'contracts',
                    title: 'Services & contracts',
                    description:
                        'Define your service catalog and set up recurring contracts that generate upcoming jobs automatically.',
                    available: true,
                },
                {
                    icon: 'checklists',
                    title: 'Checklists',
                    description: 'Build reusable checklists so every job meets the same quality standard, every time.',
                    available: true,
                },
                {
                    icon: 'photos',
                    title: 'Before & after photos',
                    description:
                        'Every completed job is documented with required before and after photos — clear proof of work for you and your client.',
                    available: true,
                },
                {
                    icon: 'reports',
                    title: 'Job reports',
                    description: 'Collect a complete completion report for every job, checklist results and photos included.',
                    available: true,
                },
                {
                    icon: 'invoices',
                    title: 'Invoices',
                    description: 'Create invoices from completed jobs and track their status from issued to paid.',
                    available: true,
                },
                {
                    icon: 'payments',
                    title: 'Payments',
                    description: 'Record payments against your invoices and always know what’s outstanding.',
                    available: true,
                },
                {
                    icon: 'dashboard',
                    title: 'Dashboard',
                    description: 'See your team activity, upcoming jobs and revenue at a glance, the moment you sign in.',
                    available: true,
                },
                {
                    icon: 'organization',
                    title: 'Organization',
                    description:
                        "Manage your company's core information — timezone, country, locations — in one dedicated, secure space.",
                    available: true,
                },
                {
                    icon: 'notifications',
                    title: 'Notifications',
                    description: 'A dedicated in-app notification center and SMS/WhatsApp alerts are on the way.',
                    available: false,
                },
                {
                    icon: 'quotes',
                    title: 'Quotes',
                    description: 'Send a quote to a prospective client before a job is confirmed.',
                    available: false,
                },
                {
                    icon: 'automation',
                    title: 'SMS & WhatsApp automation',
                    description: 'Automated SMS and WhatsApp reminders for your clients and your team.',
                    available: false,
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
            roadmapNote:
                'Clients, scheduling, contracts, checklists, photo proof, reports, invoices and payments are already built in — your whole business runs from the same place today.',
            photoAlt: 'Professional cleaning team working together in a modern home',
        },
        product: {
            eyebrow: 'See it for yourself',
            title: 'A real look at ServiceFlow',
            description: 'These are actual screens from the product, not mockups.',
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
                    description: 'Keep your company’s core information accurate and up to date.',
                    alt: 'ServiceFlow organization settings page with company details',
                },
                {
                    imageKey: 'calendar',
                    title: 'Scheduling calendar',
                    description: 'Every job on a month, week or day view, filterable by team member and status.',
                    alt: 'ServiceFlow calendar showing jobs scheduled across a month for a cleaning company',
                },
            ],
        },
        workflow: {
            eyebrow: 'How it works',
            title: 'From a scheduled job to a paid invoice',
            description: 'Here is exactly how a cleaning company runs a job with ServiceFlow, start to finish.',
            steps: [
                {
                    title: 'Set up your clients, services & team',
                    description:
                        'Create your organization, invite your collaborators and add your clients, your service catalog and your recurring contracts.',
                    available: true,
                },
                {
                    title: 'Schedule & assign the job',
                    description:
                        'Plan the job on your calendar — on its own or generated automatically from a recurring contract — and assign it to a collaborator.',
                    available: true,
                },
                {
                    title: 'Complete it with proof',
                    description:
                        'Your team confirms, starts and completes the job, checking off the checklist and capturing required before/after photos along the way.',
                    available: true,
                },
                {
                    title: 'Report, invoice & get paid',
                    description:
                        'A completion report is collected automatically, then you invoice the client and record the payment once it’s settled.',
                    available: true,
                },
            ],
            photoAlt: 'Organized cleaning team walking together with their equipment',
        },
        dashboardShowcase: {
            eyebrow: 'Your daily starting point',
            title: 'Everything important, on one screen',
            description:
                'The dashboard is the first thing you see when you sign in: who’s active on your team, which invoices are still unpaid, and how much revenue came in this month.',
        },
        comingSoon: {
            eyebrow: 'What’s next',
            title: 'Built to grow with your business',
            description:
                'ServiceFlow is actively being built. These are the modules planned next — not yet available, but on the way.',
        },
        pricing: {
            eyebrow: 'Simple, transparent pricing',
            title: 'A plan for every stage of your business',
            description: 'All plans are billed monthly. No annual contract, no setup fee.',
            trialBadge: '14-day free trial — no card required',
            perMonth: '/ month',
            employeesLabel: 'employees',
            appointmentsLabel: 'jobs / month',
            unlimited: 'Unlimited',
            cta: 'Start my free trial',
            indicativePrice: 'Indicative price — billed in USD by Paddle',
            comparePageCta: 'Compare all plans',
            supportPrefix: 'Support',
            featuresTitle: 'Included',
            notIncludedTitle: 'Not included',
            starter: {
                tagline: 'For small teams just getting started.',
                notIncluded: ['Financial dashboard', 'SMS notifications', 'WhatsApp notifications'],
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
                { label: 'Calendar & scheduling', starter: true, growth: true, pro: true },
                { label: 'Required before/after photos', starter: true, growth: true, pro: true },
                { label: 'Checklists', starter: true, growth: true, pro: true },
                { label: 'Email notifications', starter: true, growth: true, pro: true },
                { label: 'Financial dashboard', starter: false, growth: true, pro: true },
                { label: 'Full reports', starter: false, growth: false, pro: true },
                { label: 'Email support (48h)', starter: true, growth: true, pro: true },
                { label: 'WhatsApp support (24h)', starter: false, growth: true, pro: true },
                { label: 'Priority WhatsApp support (2h)', starter: false, growth: false, pro: true },
            ],
        },
        faq: {
            eyebrow: 'Questions & answers',
            title: 'Frequently asked questions',
            description: 'Everything you need to know before getting started.',
            items: [
                {
                    question: 'Who is ServiceFlow for?',
                    answer:
                        'ServiceFlow is built for professional cleaning companies that want to organize their clients, their team and their day-to-day operations from one place instead of spreadsheets, text messages and paper notebooks.',
                },
                {
                    question: 'What can I manage with ServiceFlow?',
                    answer:
                        'Your whole day-to-day: clients, your team and their roles, your service catalog and recurring contracts, scheduling and job completion with checklists and required before/after photos, completion reports, invoices and payments — all from one dashboard.',
                },
                {
                    question: 'Can I invite my team?',
                    answer:
                        'Yes. As an owner or manager, you can invite collaborators by email, assign them a role, and manage their status. Invitations expire automatically after a set period if not accepted.',
                },
                {
                    question: 'Is my business data protected?',
                    answer:
                        'Yes. Each organization has its own secure, separate workspace. Your clients, your team and your company information are never mixed with those of another business using ServiceFlow.',
                },
                {
                    question: 'Can I use ServiceFlow on my phone?',
                    answer:
                        'Yes. ServiceFlow works directly in your phone’s web browser — there is nothing to install. The interface automatically adapts to smaller screens.',
                },
                {
                    question: 'How do I create my organization?',
                    answer:
                        'Sign up for a ServiceFlow account, then create your organization in a few steps. You are automatically set as the owner, and you can start inviting your team right away.',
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
            screenshotAlt: 'ServiceFlow dashboard displayed on a phone-sized browser screen',
        },
        finalCta: {
            title: 'Ready to better organize your cleaning business?',
            description: 'Create your organization and invite your team in a few minutes.',
            cta: 'Discover ServiceFlow',
            photoAlt: 'Confident cleaning business professional in front of a service vehicle',
        },
        footer: {
            mission:
                'ServiceFlow is a software platform that helps professional cleaning companies organize their clients, their team and their day-to-day operations in one place.',
            productHeading: 'Product',
            accountHeading: 'Account',
            productLinks: [
                { label: 'Features', href: '/#features' },
                { label: 'Benefits', href: '/#benefits' },
                { label: 'Product', href: '/#product' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'FAQ', href: '/#faq' },
            ],
            accountLinks: [
                { label: 'Log in', href: '/login' },
                { label: 'Sign up', href: '/register' },
            ],
            copyright: 'ServiceFlow. All rights reserved.',
        },
    },
    fr: {
        meta: {
            title: 'ServiceFlow — Logiciel de gestion pour entreprises de nettoyage',
            description:
                'ServiceFlow aide les entreprises de nettoyage professionnelles à gérer leurs clients, leur équipe, leurs plannings et leurs interventions depuis une seule plateforme.',
        },
        nav: {
            features: 'Fonctionnalités',
            benefits: 'Avantages',
            product: 'Produit',
            pricing: 'Tarifs',
            faq: 'FAQ',
            login: 'Se connecter',
            signUp: "S'inscrire",
            dashboard: 'Tableau de bord',
            openMenu: 'Ouvrir le menu',
            closeMenu: 'Fermer le menu',
        },
        hero: {
            eyebrow: 'Conçu pour les entreprises de nettoyage professionnelles',
            titleBefore: 'Votre entreprise de nettoyage, enfin',
            titleHighlight: 'organisée',
            titleAfter: 'au même endroit.',
            description:
                "Gérez vos clients, votre équipe, vos plannings et vos interventions depuis une seule plateforme. Moins de désordre, moins de tâches oubliées, plus de temps pour développer votre entreprise.",
            primaryCta: 'Découvrir ServiceFlow',
            secondaryCta: 'Se connecter',
            trust: [
                { label: 'Rôles et permissions par équipe' },
                { label: 'Un espace par organisation' },
                { label: 'Données isolées et sécurisées' },
            ],
            screenshotAlt: "Tableau de bord ServiceFlow montrant les membres actifs, les invitations en attente, les factures impayées et le revenu du mois",
        },
        trust: {
            items: [
                {
                    title: 'Accès basé sur les rôles',
                    description:
                        "Propriétaires, managers et employés n'ont accès qu'à ce que leur rôle autorise.",
                },
                {
                    title: "Espace d'entreprise isolé",
                    description:
                        "Les données de votre organisation vivent dans leur propre espace sécurisé, jamais partagé avec d'autres entreprises.",
                },
                {
                    title: 'Invitations à expiration automatique',
                    description:
                        "Les invitations non utilisées expirent d'elles-mêmes, pour qu'aucun accès ne traîne plus longtemps que nécessaire.",
                },
                {
                    title: 'Authentification à deux facteurs et passkeys',
                    description:
                        "Connectez-vous en toute sécurité avec une application d'authentification ou une passkey, en plus de votre mot de passe.",
                },
            ],
        },
        problems: {
            eyebrow: 'Le problème des tableurs',
            title: "Une entreprise de nettoyage ne perd pas ses clients — elle les perd de vue",
            description:
                "La plupart des entreprises de nettoyage fonctionnent encore avec un mélange d'Excel, de messages et de cahiers papier. Ça marche, jusqu'au jour où ça ne marche plus.",
            problems: [
                {
                    title: 'Interventions oubliées ou en double',
                    description:
                        "Le planning vit dans la tête de quelqu'un ou dans un tableur partagé : les conflits et les oublis ne se découvrent qu'après l'appel du client.",
                },
                {
                    title: 'Aucune preuve du travail réalisé',
                    description:
                        "Sans photos avant/après ni rapport, un litige client sur la qualité se résume à la parole de l'un contre celle de l'autre.",
                },
                {
                    title: 'Des factures qui passent à la trappe',
                    description:
                        "Les interventions terminées ne se transforment pas automatiquement en factures : le travail impayé s'accumule sans qu'on s'en aperçoive.",
                },
                {
                    title: "Aucune visibilité pour le propriétaire",
                    description:
                        "Sans tableau de bord unique, savoir qui travaille aujourd'hui ou combien de revenus sont rentrés ce mois-ci demande de fouiller dans les messages.",
                },
            ],
            solutionsTitle: 'Comment ServiceFlow règle ça',
            solutions: [
                {
                    title: 'Un seul calendrier partagé',
                    description: "Chaque intervention, chaque affectation, visible par la bonne personne — plus de double réservation.",
                },
                {
                    title: 'Photos avant/après obligatoires',
                    description: "Chaque intervention terminée est documentée automatiquement, checklist et rapport inclus.",
                },
                {
                    title: "Une facturation liée à l'intervention",
                    description: "Émettez une facture directement depuis une intervention terminée et suivez chaque paiement.",
                },
                {
                    title: 'Un seul tableau de bord pour tout',
                    description: "Activité de l'équipe, interventions à venir et revenus, au même endroit dès la connexion.",
                },
            ],
        },
        features: {
            eyebrow: "Tout ce qu'il faut pour votre entreprise de nettoyage",
            title: 'Une seule plateforme pour toute votre activité de nettoyage',
            description:
                "De votre premier client à votre dernière facture, ServiceFlow couvre l'ensemble du quotidien d'une entreprise de nettoyage.",
            comingSoonBadge: 'Bientôt disponible',
            items: [
                {
                    icon: 'clients',
                    title: 'Clients',
                    description:
                        "Centralisez les coordonnées, l'adresse et l'historique de chaque client dans un espace consultable.",
                    available: true,
                },
                {
                    icon: 'team',
                    title: 'Collaborateurs',
                    description:
                        "Invitez vos collaborateurs, attribuez des rôles clairs — propriétaire, manager, employé — et gardez le contrôle sur qui peut faire quoi.",
                    available: true,
                },
                {
                    icon: 'scheduling',
                    title: 'Planification et calendrier',
                    description:
                        "Planifiez chaque intervention sur un calendrier clair, affectez-la au bon collaborateur et suivez-la de sa planification à sa réalisation.",
                    available: true,
                },
                {
                    icon: 'contracts',
                    title: 'Services et contrats',
                    description:
                        "Définissez votre catalogue de services et vos contrats récurrents, qui génèrent automatiquement les interventions à venir.",
                    available: true,
                },
                {
                    icon: 'checklists',
                    title: 'Checklists',
                    description:
                        "Créez des checklists réutilisables pour que chaque intervention respecte le même niveau de qualité, à chaque fois.",
                    available: true,
                },
                {
                    icon: 'photos',
                    title: 'Photos avant / après',
                    description:
                        "Chaque intervention terminée est documentée par des photos avant et après obligatoires — une preuve claire du travail réalisé, pour vous comme pour votre client.",
                    available: true,
                },
                {
                    icon: 'reports',
                    title: "Rapports d'intervention",
                    description:
                        "Recueillez un rapport complet pour chaque intervention, checklist et photos inclus.",
                    available: true,
                },
                {
                    icon: 'invoices',
                    title: 'Factures',
                    description: "Créez vos factures à partir des interventions terminées et suivez leur statut jusqu'au paiement.",
                    available: true,
                },
                {
                    icon: 'payments',
                    title: 'Paiements',
                    description: "Enregistrez les paiements de vos factures et connaissez toujours ce qui reste dû.",
                    available: true,
                },
                {
                    icon: 'dashboard',
                    title: 'Tableau de bord',
                    description:
                        "Visualisez d'un coup d'œil l'activité de votre équipe, les interventions à venir et vos revenus, dès la connexion.",
                    available: true,
                },
                {
                    icon: 'organization',
                    title: 'Organisation',
                    description:
                        "Gérez les informations essentielles de votre entreprise — fuseau horaire, pays, sites — dans un espace dédié et sécurisé.",
                    available: true,
                },
                {
                    icon: 'notifications',
                    title: 'Notifications',
                    description: "Un centre de notifications dans l'application et des alertes SMS/WhatsApp arrivent bientôt.",
                    available: false,
                },
                {
                    icon: 'quotes',
                    title: 'Devis',
                    description: "Envoyez un devis à un client potentiel avant la confirmation d'une intervention.",
                    available: false,
                },
                {
                    icon: 'automation',
                    title: 'Automatisation SMS et WhatsApp',
                    description: "Rappels automatisés par SMS et WhatsApp pour vos clients et votre équipe.",
                    available: false,
                },
            ],
        },
        benefits: {
            eyebrow: 'Pourquoi les entreprises de nettoyage choisissent ServiceFlow',
            title: 'Moins de temps à chercher, plus de temps pour votre entreprise',
            description:
                "ServiceFlow remplace les tableurs éparpillés, les messages et les cahiers papier par un espace unique et organisé pour votre équipe.",
            items: [
                {
                    title: 'Tout centralisé au même endroit',
                    description:
                        "Les informations de votre équipe et de votre organisation vivent dans un seul espace organisé, plutôt que dans des tableurs et des messages épars.",
                },
                {
                    title: 'Des rôles clairs pour votre équipe',
                    description:
                        "Propriétaires, managers et employés voient chacun exactement ce qui les concerne, pour des responsabilités claires à mesure que l'équipe grandit.",
                },
                {
                    title: 'Les données de votre entreprise restent les vôtres',
                    description:
                        "Chaque organisation dispose de son propre espace sécurisé et séparé — vos informations ne sont jamais mélangées avec celles d'une autre entreprise.",
                },
                {
                    title: 'Un démarrage plus rapide',
                    description:
                        "Invitez un nouveau collaborateur par e-mail en quelques secondes et attribuez-lui directement le bon rôle.",
                },
            ],
            roadmapNote:
                "Clients, planning, contrats, checklists, preuve photo, rapports, factures et paiements sont déjà intégrés — toute votre activité tient au même endroit dès aujourd'hui.",
            photoAlt: 'Équipe de nettoyage professionnelle travaillant ensemble dans une maison moderne',
        },
        product: {
            eyebrow: 'Voyez par vous-même',
            title: 'Un véritable aperçu de ServiceFlow',
            description: "Ce sont de vraies captures du produit, pas des maquettes.",
            items: [
                {
                    imageKey: 'dashboard',
                    title: 'Tableau de bord',
                    description:
                        "Une vue claire de votre organisation : activité de l'équipe, invitations en attente, factures impayées et revenus encaissés ce mois-ci.",
                    alt: "Tableau de bord ServiceFlow montrant les membres actifs, les invitations en attente, les factures impayées et le revenu du mois",
                },
                {
                    imageKey: 'collaborators',
                    title: 'Gestion de l’équipe',
                    description:
                        "Consultez chaque collaborateur, son rôle et son statut, et invitez-en de nouveaux en quelques clics.",
                    alt: 'Page des collaborateurs ServiceFlow listant les membres, leurs rôles et les invitations en attente',
                },
                {
                    imageKey: 'organization',
                    title: "Paramètres de l'organisation",
                    description: "Gardez les informations essentielles de votre entreprise à jour.",
                    alt: "Page des paramètres de l'organisation ServiceFlow avec les informations de l'entreprise",
                },
                {
                    imageKey: 'calendar',
                    title: 'Calendrier de planification',
                    description: "Chaque intervention en vue mois, semaine ou jour, filtrable par collaborateur et par statut.",
                    alt: "Calendrier ServiceFlow montrant les interventions planifiées sur un mois pour une entreprise de nettoyage",
                },
            ],
        },
        workflow: {
            eyebrow: 'Comment ça marche',
            title: "D'une intervention planifiée à une facture payée",
            description:
                "Voici exactement comment une entreprise de nettoyage réalise une intervention avec ServiceFlow, de bout en bout.",
            steps: [
                {
                    title: 'Configurez clients, services et équipe',
                    description:
                        'Créez votre organisation, invitez vos collaborateurs et ajoutez vos clients, votre catalogue de services et vos contrats récurrents.',
                    available: true,
                },
                {
                    title: "Planifiez et affectez l'intervention",
                    description:
                        "Planifiez l'intervention sur votre calendrier — seule ou générée automatiquement depuis un contrat récurrent — et affectez-la à un collaborateur.",
                    available: true,
                },
                {
                    title: 'Réalisez-la avec preuve à l’appui',
                    description:
                        "Votre équipe confirme, démarre puis termine l'intervention, en cochant la checklist et en prenant les photos avant/après obligatoires.",
                    available: true,
                },
                {
                    title: 'Rapport, facture et paiement',
                    description:
                        "Un rapport de réalisation est recueilli automatiquement, puis vous facturez le client et enregistrez le paiement une fois réglé.",
                    available: true,
                },
            ],
            photoAlt: 'Équipe de nettoyage organisée se déplaçant ensemble avec son équipement',
        },
        dashboardShowcase: {
            eyebrow: 'Votre point de départ quotidien',
            title: "L'essentiel, sur un seul écran",
            description:
                "Le tableau de bord est la première chose que vous voyez en vous connectant : qui est actif dans votre équipe, quelles factures restent impayées, et combien de revenus sont rentrés ce mois-ci.",
        },
        comingSoon: {
            eyebrow: 'La suite',
            title: 'Conçu pour grandir avec votre entreprise',
            description:
                "ServiceFlow continue d'être développé activement. Voici les modules prévus ensuite — pas encore disponibles, mais en chemin.",
        },
        pricing: {
            eyebrow: 'Des tarifs simples et transparents',
            title: 'Une formule pour chaque étape de votre entreprise',
            description: "Tous les abonnements sont mensuels. Aucun engagement annuel, aucuns frais de mise en service.",
            trialBadge: "Essai gratuit de 14 jours — aucune carte bancaire requise",
            perMonth: '/ mois',
            employeesLabel: 'employées',
            appointmentsLabel: 'missions / mois',
            unlimited: 'Illimité',
            cta: 'Démarrer mon essai gratuit',
            indicativePrice: 'Prix indicatif — facturé en USD par Paddle',
            comparePageCta: 'Comparer toutes les formules',
            supportPrefix: 'Support',
            featuresTitle: 'Inclus',
            notIncludedTitle: 'Non inclus',
            starter: {
                tagline: 'Pour les petites équipes qui démarrent.',
                notIncluded: ['Tableau de bord financier', 'Notifications SMS', 'Notifications WhatsApp'],
            },
            growth: {
                tagline: 'Notre formule la plus populaire, pour les équipes en croissance.',
                badge: 'Le plus populaire',
                notIncluded: ['Rapports complets'],
            },
            pro: {
                tagline: 'Pour les grandes équipes, sans aucune limite.',
                notIncluded: [],
            },
            comparisonTitle: 'Comparer les formules en détail',
            comparisonRows: [
                { label: 'Calendrier et planification', starter: true, growth: true, pro: true },
                { label: 'Photos avant/après obligatoires', starter: true, growth: true, pro: true },
                { label: 'Checklists', starter: true, growth: true, pro: true },
                { label: 'Notifications par email', starter: true, growth: true, pro: true },
                { label: 'Tableau de bord financier', starter: false, growth: true, pro: true },
                { label: 'Rapports complets', starter: false, growth: false, pro: true },
                { label: 'Support email (48h)', starter: true, growth: true, pro: true },
                { label: 'Support WhatsApp (24h)', starter: false, growth: true, pro: true },
                { label: 'Support WhatsApp prioritaire (2h)', starter: false, growth: false, pro: true },
            ],
        },
        faq: {
            eyebrow: 'Questions et réponses',
            title: 'Questions fréquentes',
            description: 'Tout ce qu’il faut savoir avant de commencer.',
            items: [
                {
                    question: 'À qui s’adresse ServiceFlow ?',
                    answer:
                        "ServiceFlow est conçu pour les entreprises de nettoyage professionnelles qui souhaitent organiser leurs clients, leur équipe et leur activité quotidienne en un seul endroit, plutôt que dans des tableurs, des messages et des cahiers papier.",
                },
                {
                    question: 'Que puis-je gérer avec ServiceFlow ?',
                    answer:
                        "Tout votre quotidien : vos clients, votre équipe et ses rôles, votre catalogue de services et vos contrats récurrents, la planification et la réalisation des interventions avec checklists et photos avant/après obligatoires, les rapports de réalisation, vos factures et vos paiements — le tout depuis un seul tableau de bord.",
                },
                {
                    question: 'Puis-je inviter mon équipe ?',
                    answer:
                        "Oui. En tant que propriétaire ou manager, vous pouvez inviter des collaborateurs par e-mail, leur attribuer un rôle, et gérer leur statut. Les invitations expirent automatiquement après un certain délai si elles ne sont pas acceptées.",
                },
                {
                    question: 'Mes données professionnelles sont-elles protégées ?',
                    answer:
                        "Oui. Chaque organisation dispose de son propre espace sécurisé et séparé. Vos clients, votre équipe et les informations de votre entreprise ne sont jamais mélangés avec ceux d'une autre entreprise utilisant ServiceFlow.",
                },
                {
                    question: 'Puis-je utiliser ServiceFlow sur mon téléphone ?',
                    answer:
                        "Oui. ServiceFlow fonctionne directement dans le navigateur de votre téléphone — il n'y a rien à installer. L'interface s'adapte automatiquement aux petits écrans.",
                },
                {
                    question: 'Comment créer mon organisation ?',
                    answer:
                        "Créez un compte ServiceFlow, puis créez votre organisation en quelques étapes. Vous êtes automatiquement défini comme propriétaire, et vous pouvez commencer à inviter votre équipe immédiatement.",
                },
            ],
        },
        mobile: {
            eyebrow: 'Utilisable en déplacement',
            title: 'Votre espace de travail, directement dans le navigateur de votre téléphone',
            description:
                "ServiceFlow fonctionne directement dans le navigateur de votre téléphone — aucune application séparée à installer. Les mêmes écrans que sur ordinateur s'adaptent automatiquement à un petit écran.",
            bullets: [
                'Consultez votre tableau de bord depuis n’importe où',
                'Gérez votre équipe en déplacement',
                'Aucune application native ni installation nécessaire — ouvrez simplement votre navigateur',
            ],
            screenshotAlt: "Tableau de bord ServiceFlow affiché sur un écran de navigateur au format téléphone",
        },
        finalCta: {
            title: 'Prêt à mieux organiser votre entreprise de nettoyage ?',
            description: 'Créez votre organisation et invitez votre équipe en quelques minutes.',
            cta: 'Découvrir ServiceFlow',
            photoAlt: 'Professionnelle d’une entreprise de nettoyage confiante devant un véhicule de service',
        },
        footer: {
            mission:
                "ServiceFlow est une plateforme logicielle qui aide les entreprises de nettoyage professionnelles à organiser leurs clients, leur équipe et leur activité quotidienne en un seul endroit.",
            productHeading: 'Produit',
            accountHeading: 'Compte',
            productLinks: [
                { label: 'Fonctionnalités', href: '/#features' },
                { label: 'Avantages', href: '/#benefits' },
                { label: 'Produit', href: '/#product' },
                { label: 'Tarifs', href: '/pricing' },
                { label: 'FAQ', href: '/#faq' },
            ],
            accountLinks: [
                { label: 'Se connecter', href: '/login' },
                { label: "S'inscrire", href: '/register' },
            ],
            copyright: 'ServiceFlow. Tous droits réservés.',
        },
    },
};
