export const LANDING_LANGUAGES = ['fr'] as const;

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
        items: LandingFeatureItem[];
    };
    benefits: {
        eyebrow: string;
        title: string;
        description: string;
        items: LandingBenefitItem[];
        allInOneNote: string;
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
        photoAlt: string;
    };
    footer: {
        mission: string;
        productHeading: string;
        accountHeading: string;
        legalHeading: string;
        productLinks: LandingNavLink[];
        accountLinks: LandingNavLink[];
        legalLinks: LandingNavLink[];
        contactEmail: string;
        copyright: string;
        founderCredit: string;
    };
};

export const landingTranslations: Record<LandingLanguage, LandingStrings> = {
    fr: {
        meta: {
            title: 'Logiciel de gestion pour entreprises de nettoyage',
            description:
                'ServiceFlow aide les entreprises de nettoyage professionnelles à gérer leurs clients, leurs équipes, leurs plannings et leurs missions depuis une seule plateforme.',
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
            titleAfter: 'en un seul endroit.',
            description:
                'Gérez vos clients, votre équipe, vos plannings et vos missions depuis une seule plateforme. Moins de désordre, moins de tâches oubliées, plus de temps pour développer votre activité.',
            primaryCta: 'Découvrir ServiceFlow',
            secondaryCta: 'Se connecter',
            trust: [
                { label: 'Rôles et permissions par équipe' },
                { label: 'Un espace de travail par organisation' },
                { label: 'Données de l’entreprise sécurisées et isolées' },
            ],
            screenshotAlt: 'Tableau de bord ServiceFlow affichant les membres actifs, les invitations en attente, les factures impayées et le chiffre d’affaires mensuel',
        },
        trust: {
            items: [
                {
                    title: 'Accès basé sur les rôles',
                    description: "Propriétaires, managers et employés n'ont accès qu'à ce que leur rôle autorise.",
                },
                {
                    title: 'Espace de travail isolé par entreprise',
                    description:
                        'Les données de votre organisation vivent dans leur propre espace sécurisé, jamais partagé avec d’autres entreprises.',
                },
                {
                    title: 'Invitations à expiration automatique',
                    description:
                        "Les invitations non utilisées expirent d'elles-mêmes, pour que l'accès ne traîne jamais plus longtemps que nécessaire.",
                },
                {
                    title: 'Authentification à deux facteurs et clés d’accès',
                    description:
                        'Connectez-vous en toute sécurité avec une application d’authentification ou une clé d’accès, en plus de votre mot de passe.',
                },
            ],
        },
        problems: {
            eyebrow: 'Le problème des tableurs',
            title: 'Les entreprises de nettoyage ne perdent pas leurs clients — elles en perdent le suivi',
            description:
                "La plupart des entreprises de nettoyage fonctionnent encore avec un mélange d'Excel, de SMS et de cahiers papier. Ça marche, jusqu'au jour où ça ne marche plus.",
            problems: [
                {
                    title: 'Missions oubliées ou doublées',
                    description:
                        "Les plannings vivent dans la tête de quelqu'un ou dans un tableur partagé : les conflits et les absences ne sont découverts qu'après l'appel du client.",
                },
                {
                    title: 'Aucune preuve du travail effectué',
                    description:
                        "Sans photos avant/après ni rapport, un litige client sur la qualité se résume à la parole de l'un contre celle de l'autre.",
                },
                {
                    title: 'Des factures qui passent à la trappe',
                    description:
                        'Les missions terminées ne se transforment pas automatiquement en factures : les impayés s’accumulent sans qu’on s’en rende compte.',
                },
                {
                    title: 'Aucune visibilité pour le dirigeant',
                    description:
                        "Sans tableau de bord unique, savoir qui travaille aujourd'hui ou combien de chiffre d'affaires est rentré ce mois-ci veut dire fouiller dans des messages.",
                },
            ],
            solutionsTitle: 'Comment ServiceFlow règle ça',
            solutions: [
                {
                    title: 'Un calendrier partagé',
                    description: 'Chaque mission, chaque affectation, visible par la bonne personne — plus aucun double-booking.',
                },
                {
                    title: 'Photos avant/après obligatoires',
                    description: 'Chaque mission terminée est documentée automatiquement, avec checklist et rapport.',
                },
                {
                    title: 'Facturation liée à la mission',
                    description: 'Émettez une facture directement depuis une mission terminée et suivez chaque paiement.',
                },
                {
                    title: 'Un tableau de bord pour tout',
                    description: "L'activité de l'équipe, les missions à venir et le chiffre d'affaires, au même endroit dès la connexion.",
                },
            ],
        },
        features: {
            eyebrow: 'Tout ce dont votre entreprise de nettoyage a besoin',
            title: 'Une seule plateforme pour toute votre activité',
            description:
                'De votre premier client à votre dernière facture, ServiceFlow couvre tout le quotidien d’une entreprise de nettoyage.',
            items: [
                {
                    icon: 'clients',
                    title: 'Clients',
                    description:
                        'Gardez les coordonnées, l’adresse et l’historique de chaque client dans un seul endroit consultable.',
                },
                {
                    icon: 'team',
                    title: 'Équipe',
                    description:
                        'Invitez vos collaborateurs, attribuez des rôles clairs — propriétaire, manager, employé — et gardez le contrôle sur qui peut faire quoi.',
                },
                {
                    icon: 'scheduling',
                    title: 'Planning & calendrier',
                    description:
                        'Planifiez chaque mission sur un calendrier clair, affectez-la au bon collaborateur, et suivez-la de planifiée à terminée.',
                },
                {
                    icon: 'contracts',
                    title: 'Services & contrats',
                    description:
                        'Définissez votre catalogue de services et mettez en place des contrats récurrents qui génèrent automatiquement les prochaines missions.',
                },
                {
                    icon: 'checklists',
                    title: 'Checklists',
                    description: 'Créez des checklists réutilisables pour que chaque mission respecte le même niveau de qualité, à chaque fois.',
                },
                {
                    icon: 'photos',
                    title: 'Photos avant/après',
                    description:
                        'Chaque mission terminée est documentée avec des photos avant et après obligatoires — une preuve claire du travail effectué pour vous et votre client.',
                },
                {
                    icon: 'reports',
                    title: 'Rapports de mission',
                    description: 'Récoltez un rapport de fin de mission complet, résultats de checklist et photos inclus.',
                },
                {
                    icon: 'invoices',
                    title: 'Factures',
                    description: 'Créez des factures depuis les missions terminées et suivez leur statut, d’émise à payée.',
                },
                {
                    icon: 'payments',
                    title: 'Paiements',
                    description: 'Enregistrez les paiements sur vos factures et sachez toujours ce qu’il reste à encaisser.',
                },
                {
                    icon: 'dashboard',
                    title: 'Tableau de bord',
                    description: "Visualisez l'activité de votre équipe, les missions à venir et le chiffre d'affaires en un coup d'œil, dès la connexion.",
                },
                {
                    icon: 'organization',
                    title: 'Organisation',
                    description:
                        'Gérez les informations essentielles de votre entreprise — fuseau horaire, pays, sites — dans un espace dédié et sécurisé.',
                },
            ],
        },
        benefits: {
            eyebrow: 'Pourquoi les entreprises de nettoyage choisissent ServiceFlow',
            title: 'Moins de course après l’information, plus de temps pour votre activité',
            description:
                'ServiceFlow remplace les tableurs éparpillés, les SMS et les cahiers papier par un espace organisé unique pour votre équipe.',
            items: [
                {
                    title: 'Tout au même endroit',
                    description:
                        'Les informations de votre équipe et de votre organisation vivent dans un seul espace de travail organisé, plutôt que dans des tableurs et des fils de discussion éparpillés.',
                },
                {
                    title: 'Des rôles clairs pour votre équipe',
                    description:
                        'Propriétaires, managers et employés voient chacun exactement ce qu’ils doivent voir, pour que les responsabilités restent claires à mesure que votre équipe grandit.',
                },
                {
                    title: 'Les données de votre entreprise restent les vôtres',
                    description:
                        'Chaque organisation dispose de son propre espace sécurisé et distinct — les informations de votre entreprise ne sont jamais mélangées avec celles d’une autre.',
                },
                {
                    title: 'Un démarrage plus rapide',
                    description:
                        'Invitez un nouveau collaborateur par e-mail en quelques secondes et donnez-lui le bon rôle dès le premier jour.',
                },
            ],
            allInOneNote:
                'Clients, planning, contrats, checklists, preuve photo, rapports, factures et paiements sont déjà intégrés — toute votre activité tourne déjà au même endroit.',
            photoAlt: 'Équipe de nettoyage professionnelle travaillant ensemble dans une maison moderne',
        },
        product: {
            eyebrow: 'Voyez par vous-même',
            title: 'Un vrai aperçu de ServiceFlow',
            description: 'Ce sont de vrais écrans du produit, pas des maquettes.',
            items: [
                {
                    imageKey: 'dashboard',
                    title: 'Tableau de bord',
                    description:
                        'Une vue d’ensemble claire de votre organisation : activité de l’équipe, invitations en attente, factures impayées et chiffre d’affaires encaissé ce mois-ci.',
                    alt: 'Tableau de bord ServiceFlow affichant les membres actifs, les invitations en attente, les factures impayées et le chiffre d’affaires mensuel',
                },
                {
                    imageKey: 'collaborators',
                    title: 'Gestion d’équipe',
                    description:
                        'Visualisez chaque collaborateur, son rôle et son statut, et invitez-en de nouveaux en quelques clics.',
                    alt: 'Page équipe ServiceFlow listant les collaborateurs, leurs rôles et les invitations en attente',
                },
                {
                    imageKey: 'organization',
                    title: 'Paramètres de l’organisation',
                    description: 'Gardez les informations essentielles de votre entreprise exactes et à jour.',
                    alt: 'Page des paramètres de l’organisation ServiceFlow avec les informations de l’entreprise',
                },
                {
                    imageKey: 'calendar',
                    title: 'Calendrier de planning',
                    description: 'Chaque mission en vue mois, semaine ou jour, filtrable par membre d’équipe et par statut.',
                    alt: 'Calendrier ServiceFlow affichant les missions planifiées sur un mois pour une entreprise de nettoyage',
                },
            ],
        },
        workflow: {
            eyebrow: 'Comment ça marche',
            title: 'D’une mission planifiée à une facture payée',
            description: 'Voici exactement comment une entreprise de nettoyage gère une mission avec ServiceFlow, du début à la fin.',
            steps: [
                {
                    title: 'Configurez vos clients, services et équipe',
                    description:
                        'Créez votre organisation, invitez vos collaborateurs et ajoutez vos clients, votre catalogue de services et vos contrats récurrents.',
                },
                {
                    title: 'Planifiez et affectez la mission',
                    description:
                        'Planifiez la mission sur votre calendrier — seule ou générée automatiquement depuis un contrat récurrent — et affectez-la à un collaborateur.',
                },
                {
                    title: 'Réalisez-la avec preuve à l’appui',
                    description:
                        'Votre équipe confirme, démarre et termine la mission, en cochant la checklist et en prenant les photos avant/après obligatoires en chemin.',
                },
                {
                    title: 'Rapport, facture et paiement',
                    description:
                        'Un rapport de fin de mission est récolté automatiquement, puis vous facturez le client et enregistrez le paiement une fois réglé.',
                },
            ],
            photoAlt: 'Équipe de nettoyage organisée marchant ensemble avec son équipement',
        },
        dashboardShowcase: {
            eyebrow: 'Votre point de départ quotidien',
            title: 'Tout l’essentiel, sur un seul écran',
            description:
                'Le tableau de bord est la première chose que vous voyez en vous connectant : qui est actif dans votre équipe, quelles factures restent impayées, et combien de chiffre d’affaires est rentré ce mois-ci.',
        },
        pricing: {
            eyebrow: 'Des tarifs simples et transparents',
            title: 'Une offre pour chaque étape de votre activité',
            description: 'Toutes les offres sont facturées mensuellement. Aucun engagement annuel, aucuns frais de mise en service.',
            trialBadge: '14 jours d’essai gratuit — aucune carte requise',
            perMonth: '/ mois',
            employeesLabel: 'employés',
            appointmentsLabel: 'missions / mois',
            unlimited: 'Illimité',
            cta: 'Démarrer mon essai gratuit',
            durationLabels: { 1: '1 mois', 3: '3 mois', 6: '6 mois' },
            billedOnceSuffix: 'facturé en une fois',
            comparePageCta: 'Comparer toutes les offres',
            supportPrefix: 'Support',
            featuresTitle: 'Inclus',
            notIncludedTitle: 'Non inclus',
            starter: {
                tagline: 'Pour les petites équipes qui démarrent.',
                notIncluded: ['Tableau de bord financier', 'Support WhatsApp'],
            },
            growth: {
                tagline: 'Notre offre la plus populaire, pour les équipes en croissance.',
                badge: 'Le plus populaire',
                notIncluded: ['Rapports complets'],
            },
            pro: {
                tagline: 'Pour les grandes équipes, sans limites.',
                notIncluded: [],
            },
            comparisonTitle: 'Comparer les offres en détail',
            comparisonRows: [
                { label: 'Planning & calendrier', starter: true, growth: true, pro: true },
                { label: 'Photos avant/après obligatoires', starter: true, growth: true, pro: true },
                { label: 'Checklists', starter: true, growth: true, pro: true },
                { label: 'Notifications par e-mail', starter: true, growth: true, pro: true },
                { label: 'Tableau de bord financier', starter: false, growth: true, pro: true },
                { label: 'Rapports complets', starter: false, growth: false, pro: true },
                { label: 'Support e-mail (48h)', starter: true, growth: true, pro: true },
                { label: 'Support WhatsApp (24h)', starter: false, growth: true, pro: true },
                { label: 'Support WhatsApp prioritaire (2h)', starter: false, growth: false, pro: true },
            ],
        },
        faq: {
            eyebrow: 'Questions & réponses',
            title: 'Questions fréquentes',
            description: 'Tout ce qu’il faut savoir avant de commencer.',
            items: [
                {
                    question: 'À qui s’adresse ServiceFlow ?',
                    answer:
                        'ServiceFlow est conçu pour les entreprises de nettoyage professionnelles qui veulent organiser leurs clients, leur équipe et leur quotidien depuis un seul endroit, plutôt que des tableurs, des SMS et des cahiers papier.',
                },
                {
                    question: 'Que puis-je gérer avec ServiceFlow ?',
                    answer:
                        'Tout votre quotidien : les clients, votre équipe et ses rôles, votre catalogue de services et vos contrats récurrents, la planification et la réalisation des missions avec checklists et photos avant/après obligatoires, les rapports de fin de mission, les factures et les paiements — tout depuis un seul tableau de bord.',
                },
                {
                    question: 'Puis-je inviter mon équipe ?',
                    answer:
                        'Oui. En tant que propriétaire ou manager, vous pouvez inviter des collaborateurs par e-mail, leur attribuer un rôle, et gérer leur statut. Les invitations expirent automatiquement après un certain délai si elles ne sont pas acceptées.',
                },
                {
                    question: 'Les données de mon entreprise sont-elles protégées ?',
                    answer:
                        'Oui. Chaque organisation dispose de son propre espace sécurisé et distinct. Vos clients, votre équipe et les informations de votre entreprise ne sont jamais mélangés avec ceux d’une autre entreprise utilisant ServiceFlow.',
                },
                {
                    question: 'Puis-je utiliser ServiceFlow sur mon téléphone ?',
                    answer:
                        'Oui. ServiceFlow fonctionne directement dans le navigateur de votre téléphone — il n’y a rien à installer. L’interface s’adapte automatiquement aux petits écrans.',
                },
                {
                    question: 'Comment créer mon organisation ?',
                    answer:
                        'Créez un compte ServiceFlow, puis créez votre organisation en quelques étapes. Vous êtes automatiquement désigné comme propriétaire, et vous pouvez commencer à inviter votre équipe immédiatement.',
                },
            ],
        },
        mobile: {
            eyebrow: 'Fonctionne en déplacement',
            title: 'Votre espace de travail, directement dans le navigateur de votre téléphone',
            description:
                'ServiceFlow fonctionne directement dans le navigateur de votre téléphone — il n’y a aucune application séparée à installer. Les mêmes écrans que sur ordinateur s’adaptent automatiquement à un écran plus petit.',
            bullets: [
                'Consultez votre tableau de bord depuis n’importe où',
                'Gérez votre équipe en déplacement',
                'Aucune application native ni installation nécessaire — ouvrez simplement votre navigateur',
            ],
            screenshotAlt: 'Tableau de bord ServiceFlow affiché sur un écran de navigateur taille téléphone',
        },
        finalCta: {
            title: 'Prêt à mieux organiser votre entreprise de nettoyage ?',
            description: 'Créez votre organisation et invitez votre équipe en quelques minutes.',
            cta: 'Découvrir ServiceFlow',
            photoAlt: 'Professionnel du nettoyage confiant devant un véhicule de service',
        },
        footer: {
            mission:
                'ServiceFlow est la plateforme logicielle tout-en-un qui aide les entreprises de nettoyage professionnelles à organiser leurs clients, leur équipe et leur quotidien en un seul endroit.',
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
            legalHeading: 'Légal',
            legalLinks: [
                { label: 'Politique de confidentialité', href: '/privacy' },
                { label: 'Conditions d’utilisation', href: '/terms' },
                { label: 'Politique de remboursement', href: '/refund-policy' },
            ],
            contactEmail: 'Contact : support@getserviceflow.shop',
            copyright: 'ServiceFlow. Tous droits réservés.',
            founderCredit: 'Fondé par Abiola Romdone Eriola',
        },
    },
};
