/**
 * Décision définitive (porteur du projet, 2026-12-27, voir `PROJECT_MASTER_CONTEXT.md` §2) : le
 * français est la langue par défaut de la page publique — nos clients sont francophones. `fr`
 * reste en premier et sert de valeur de repli partout (`getStoredLanguage()` ci-dessous).
 * L'anglais reste disponible comme option plus tard (voir `en` ci-dessous, jamais supprimé), mais
 * ne redevient jamais la langue par défaut sans nouvelle validation explicite — ne pas répéter le
 * revirement du 2026-12-24.
 */
export const LANDING_LANGUAGES = ['fr', 'en'] as const;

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
        keywords: string;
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
    contact: {
        eyebrow: string;
        title: string;
        description: string;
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
    fr: {
        meta: {
            title: 'Logiciel de gestion pour entreprises de nettoyage',
            description:
                'ServiceFlow aide les entreprises de nettoyage professionnel à gérer leurs clients, leurs équipes, leurs plannings et leurs missions depuis une seule plateforme.',
            keywords:
                'logiciel gestion entreprise de nettoyage, logiciel nettoyage professionnel, planning équipe de nettoyage, CRM entreprise de nettoyage, facturation entreprise de nettoyage, ServiceFlow',
        },
        nav: {
            features: 'Fonctionnalités',
            benefits: 'Avantages',
            product: 'Produit',
            pricing: 'Tarifs',
            faq: 'FAQ',
            login: 'Connexion',
            signUp: 'Inscription',
            clientPortal: 'Espace client',
            dashboard: 'Tableau de bord',
            openMenu: 'Ouvrir le menu',
            closeMenu: 'Fermer le menu',
        },
        hero: {
            eyebrow: 'Conçu pour les entreprises de nettoyage professionnel',
            titleBefore: 'Votre entreprise de nettoyage, enfin',
            titleHighlight: 'organisée',
            titleAfter: 'au même endroit.',
            description:
                'Gérez vos clients, votre équipe, vos plannings et vos missions depuis une seule plateforme. Moins de désordre, moins de tâches oubliées, plus de temps pour développer votre entreprise.',
            primaryCta: 'Je suis une entreprise de nettoyage',
            secondaryCta: 'Espace client',
            trust: [
                { label: 'Rôles et permissions par équipe' },
                { label: 'Un espace de travail par entreprise' },
                { label: 'Données d’entreprise sécurisées et isolées' },
            ],
            heroPhotoAlt:
                'Une équipe de professionnels du nettoyage en tenue, avec leur matériel, dans un salon lumineux et propre',
        },
        trust: {
            eyebrow: 'Pourquoi les clients font confiance à la mission',
            title: 'Une preuve du travail que vos clients peuvent vraiment voir',
            description:
                'Chaque mission réservée via ServiceFlow s’accompagne des quatre mêmes éléments qu’un client recherche avant de faire confiance à une entreprise de nettoyage.',
            items: [
                {
                    title: 'Photos avant/après',
                    description:
                        'Chaque employé documente la mission avec des photos avant et après prises uniquement à l’appareil photo, visibles par vous et par le client.',
                },
                {
                    title: 'Facturation claire',
                    description:
                        'Une facture claire et détaillée pour chaque mission, avec un suivi du paiement de l’émission jusqu’au règlement.',
                },
                {
                    title: 'Chat direct',
                    description:
                        'Les clients et votre équipe échangent directement sur la mission, sans se relancer par téléphone.',
                },
                {
                    title: 'Suivi de mission en direct',
                    description:
                        'Les clients voient leur mission passer de planifiée à en cours puis terminée, en temps réel.',
                },
            ],
        },
        services: {
            eyebrow: 'Tous les services que vous proposez',
            title: 'Conçu pour les missions que vous réalisez vraiment',
            description:
                'D’un simple canapé à un bureau complet, ServiceFlow garde chaque service que vous proposez — et sa preuve de réalisation — organisé au même endroit.',
            items: [
                {
                    key: 'sofa',
                    title: 'Canapés et tissus d’ameublement',
                    description:
                        'Nettoyage en profondeur des canapés, fauteuils et meubles rembourrés.',
                    alt: 'Un embout d’aspirateur nettoyant l’assise d’un canapé rembourré',
                },
                {
                    key: 'rug',
                    title: 'Nettoyage de tapis',
                    description:
                        'Nettoyage soigné des tapis d’appoint, quels que soient leur taille et leur tissu.',
                    alt: 'Un aspirateur sur un tapis à motifs',
                },
                {
                    key: 'windows',
                    title: 'Nettoyage de vitres',
                    description:
                        'Nettoyage de vitres intérieures et extérieures, sans traces.',
                    alt: 'Un professionnel nettoyant une grande baie vitrée avec une raclette télescopique',
                },
                {
                    key: 'house',
                    title: 'Nettoyage de maison et d’appartement',
                    description:
                        'Nettoyage complet du logement, d’un simple rafraîchissement à un grand nettoyage.',
                    alt: 'Deux professionnels nettoyant l’intérieur d’une maison moderne et lumineuse',
                },
                {
                    key: 'car',
                    title: 'Nettoyage intérieur de voiture',
                    description:
                        'Aspiration, essuyage et finitions pour un intérieur impeccable.',
                    alt: 'Un outil professionnel nettoyant en profondeur un siège de voiture',
                },
                {
                    key: 'carpet',
                    title: 'Nettoyage de moquette',
                    description:
                        'Nettoyage vapeur et en profondeur pour éliminer taches et odeurs.',
                    alt: 'Un professionnel nettoyant une moquette à la vapeur',
                },
                {
                    key: 'mattress',
                    title: 'Nettoyage de matelas',
                    description:
                        'Désinfection et nettoyage en profondeur des matelas pour un intérieur plus sain.',
                    alt: 'Un professionnel nettoyant un matelas',
                },
                {
                    key: 'office',
                    title: 'Nettoyage de bureaux',
                    description:
                        'Des espaces professionnels impeccables, selon un planning adapté à votre activité.',
                    alt: 'Un professionnel nettoyant un espace de bureau',
                },
            ],
        },
        problems: {
            eyebrow: 'Le problème avec les tableurs',
            title: 'Les entreprises de nettoyage ne perdent pas leurs clients — elles en perdent le fil',
            description:
                'La plupart des entreprises de nettoyage fonctionnent encore avec un mélange d’Excel, de messages et de cahiers papier. Ça marche, jusqu’au jour où ça ne marche plus.',
            problems: [
                {
                    title: 'Missions oubliées ou doublement réservées',
                    description:
                        'Le planning vit dans la tête de quelqu’un ou dans un tableur partagé : les conflits et les absences ne se remarquent qu’après l’appel du client.',
                },
                {
                    title: 'Aucune preuve du travail réalisé',
                    description:
                        'Sans photos avant/après ni rapport, un désaccord avec un client sur la qualité se résume à sa parole contre la vôtre.',
                },
                {
                    title: 'Des factures qui passent à la trappe',
                    description:
                        'Les missions terminées ne se transforment pas automatiquement en factures : les impayés s’accumulent sans qu’on s’en rende compte.',
                },
                {
                    title: 'Aucune visibilité pour le dirigeant',
                    description:
                        'Sans tableau de bord unique, savoir qui travaille aujourd’hui ou combien de chiffre d’affaires est rentré ce mois-ci veut dire fouiller dans les messages.',
                },
            ],
            solutionsTitle: 'Comment ServiceFlow règle ça',
            solutions: [
                {
                    title: 'Un calendrier partagé',
                    description:
                        'Chaque mission, chaque affectation, visible par la bonne personne — plus aucun double-booking.',
                },
                {
                    title: 'Photos avant/après obligatoires',
                    description:
                        'Chaque mission terminée est documentée automatiquement, avec checklists et rapport.',
                },
                {
                    title: 'Facturation liée à la mission',
                    description:
                        'Émettez une facture directement depuis une mission terminée et suivez chaque paiement.',
                },
                {
                    title: 'Un tableau de bord pour tout',
                    description:
                        'L’activité de l’équipe, les missions à venir et le chiffre d’affaires, au même endroit dès la connexion.',
                },
            ],
        },
        features: {
            eyebrow: 'Tout ce dont votre entreprise de nettoyage a besoin',
            title: 'Une seule plateforme pour toute votre entreprise de nettoyage',
            description:
                'De votre premier client à votre dernière facture, ServiceFlow couvre tout le quotidien d’une entreprise de nettoyage.',
            items: [
                {
                    icon: 'clients',
                    title: 'Clients',
                    description:
                        'Gardez les coordonnées, l’adresse et l’historique de chaque client au même endroit, facilement consultables.',
                },
                {
                    icon: 'team',
                    title: 'Membres de l’équipe',
                    description:
                        'Invitez vos collaborateurs, attribuez des rôles clairs — propriétaire, manager, employé — et gardez le contrôle sur qui peut faire quoi.',
                },
                {
                    icon: 'scheduling',
                    title: 'Planning et calendrier',
                    description:
                        'Planifiez chaque mission sur un calendrier clair, affectez-la au bon collaborateur et suivez-la de planifiée à terminée.',
                },
                {
                    icon: 'contracts',
                    title: 'Services et contrats',
                    description:
                        'Définissez votre catalogue de services et mettez en place des contrats récurrents qui génèrent automatiquement les prochaines missions.',
                },
                {
                    icon: 'checklists',
                    title: 'Checklists',
                    description:
                        'Créez des checklists réutilisables pour que chaque mission respecte le même niveau de qualité, à chaque fois.',
                },
                {
                    icon: 'photos',
                    title: 'Photos avant/après',
                    description:
                        'Chaque mission terminée est documentée avec des photos avant et après obligatoires — une preuve claire du travail réalisé pour vous et votre client.',
                },
                {
                    icon: 'reports',
                    title: 'Rapports de mission',
                    description:
                        'Récupérez un rapport de réalisation complet pour chaque mission, checklist et photos inclus.',
                },
                {
                    icon: 'invoices',
                    title: 'Factures',
                    description:
                        'Créez des factures à partir des missions terminées et suivez leur statut de l’émission jusqu’au paiement.',
                },
                {
                    icon: 'payments',
                    title: 'Paiements',
                    description:
                        'Enregistrez les paiements reçus sur vos factures et sachez toujours ce qu’il reste à encaisser.',
                },
                {
                    icon: 'dashboard',
                    title: 'Tableau de bord',
                    description:
                        'Visualisez en un coup d’œil l’activité de votre équipe, les missions à venir et le chiffre d’affaires, dès la connexion.',
                },
                {
                    icon: 'organization',
                    title: 'Entreprise',
                    description:
                        'Gérez les informations essentielles de votre entreprise — fuseau horaire, pays, sites — dans un espace dédié et sécurisé.',
                },
            ],
        },
        benefits: {
            eyebrow:
                'Pourquoi les entreprises de nettoyage choisissent ServiceFlow',
            title: 'Moins de relances, plus de temps pour votre entreprise',
            description:
                'ServiceFlow remplace les tableurs éparpillés, les messages et les cahiers papier par un espace organisé unique pour votre équipe.',
            items: [
                {
                    title: 'Tout au même endroit',
                    description:
                        'Les informations de votre équipe et de votre entreprise vivent dans un espace de travail unique et organisé, plutôt que dans des tableurs et des fils de discussion éparpillés.',
                },
                {
                    title: 'Des rôles clairs pour votre équipe',
                    description:
                        'Propriétaires, managers et employés voient chacun exactement ce qui les concerne, pour que les responsabilités restent claires à mesure que votre équipe grandit.',
                },
                {
                    title: 'Les données de votre entreprise vous appartiennent',
                    description:
                        'Chaque entreprise dispose de son propre espace sécurisé et séparé — vos informations ne sont jamais mélangées avec celles d’une autre entreprise.',
                },
                {
                    title: 'Une intégration plus rapide',
                    description:
                        'Invitez un nouveau collaborateur par e-mail en quelques secondes et attribuez-lui le bon rôle dès le premier jour.',
                },
            ],
            allInOneNote:
                'Clients, planning, contrats, checklists, preuve photo, rapports, factures et paiements sont déjà intégrés — toute votre entreprise fonctionne déjà depuis le même endroit.',
        },
        product: {
            eyebrow: 'Voyez par vous-même',
            title: 'Un vrai aperçu de ServiceFlow',
            description:
                'Ce sont de vrais écrans du produit, pas des maquettes.',
            items: [
                {
                    imageKey: 'dashboard',
                    title: 'Tableau de bord',
                    description:
                        'Une vue d’ensemble claire de votre entreprise : activité de l’équipe, invitations en attente, factures impayées et chiffre d’affaires encaissé ce mois-ci.',
                    alt: 'Tableau de bord ServiceFlow affichant les membres actifs de l’équipe, les invitations en attente, les factures impayées et le chiffre d’affaires mensuel',
                },
                {
                    imageKey: 'collaborators',
                    title: 'Gestion d’équipe',
                    description:
                        'Visualisez chaque collaborateur, son rôle et son statut, et invitez-en de nouveaux en quelques clics.',
                    alt: 'Page des membres de l’équipe ServiceFlow listant les collaborateurs, leurs rôles et les invitations en attente',
                },
                {
                    imageKey: 'organization',
                    title: 'Paramètres de l’entreprise',
                    description:
                        'Gardez les informations essentielles de votre entreprise à jour et exactes.',
                    alt: 'Page des paramètres d’entreprise ServiceFlow avec les informations de la société',
                },
                {
                    imageKey: 'calendar',
                    title: 'Calendrier de planning',
                    description:
                        'Chaque mission en vue mois, semaine ou jour, filtrable par collaborateur et par statut.',
                    alt: 'Calendrier ServiceFlow affichant les missions planifiées sur un mois pour une entreprise de nettoyage',
                },
            ],
        },
        workflow: {
            eyebrow: 'Comment ça marche',
            title: 'D’une mission planifiée à une facture payée',
            description:
                'Voici exactement comment une entreprise de nettoyage réalise une mission avec ServiceFlow, du début à la fin.',
            steps: [
                {
                    title: 'Configurez vos clients, vos services et votre équipe',
                    description:
                        'Créez votre entreprise, invitez vos collaborateurs et ajoutez vos clients, votre catalogue de services et vos contrats récurrents.',
                },
                {
                    title: 'Planifiez et affectez la mission',
                    description:
                        'Planifiez la mission sur votre calendrier — seule ou générée automatiquement depuis un contrat récurrent — et affectez-la à un collaborateur.',
                },
                {
                    title: 'Réalisez-la avec preuve à l’appui',
                    description:
                        'Votre équipe confirme, démarre et termine la mission, en cochant la checklist et en prenant les photos avant/après obligatoires au passage.',
                },
                {
                    title: 'Rapport, facture et paiement',
                    description:
                        'Un rapport de réalisation est collecté automatiquement, puis vous facturez le client et enregistrez le paiement une fois réglé.',
                },
            ],
        },
        dashboardShowcase: {
            eyebrow: 'Votre point de départ quotidien',
            title: 'Tout ce qui compte, sur un seul écran',
            description:
                'Le tableau de bord est la première chose que vous voyez en vous connectant : qui est actif dans votre équipe, quelles factures restent impayées, et combien de chiffre d’affaires est rentré ce mois-ci.',
            alt: 'Tableau de bord ServiceFlow affichant les membres actifs de l’équipe, les invitations en attente, les factures impayées et le chiffre d’affaires mensuel',
        },
        pricing: {
            eyebrow: 'Des tarifs simples et transparents',
            title: 'Une offre pour chaque étape de votre entreprise',
            description:
                'Aucun engagement annuel, aucuns frais de mise en service.',
            trialBadge: 'Essai gratuit de 14 jours — aucune carte requise',
            perMonth: '/ mois',
            employeesLabel: 'employés',
            appointmentsLabel: 'missions / mois',
            unlimited: 'Illimité',
            cta: 'Démarrer mon essai gratuit',
            durationLabels: { 1: '1 mois', 3: '3 mois', 6: '6 mois' },
            billingCadenceLabels: {
                1: 'Facturé mensuellement. Résiliable à tout moment.',
                3: 'Facturé tous les 3 mois. Résiliable à tout moment.',
                6: 'Facturé tous les 6 mois. Résiliable à tout moment.',
            },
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
                tagline:
                    'Notre offre la plus populaire, pour les équipes en croissance.',
                badge: 'Le plus populaire',
                notIncluded: ['Rapports complets'],
            },
            pro: {
                tagline: 'Pour les grandes équipes, sans limites.',
                notIncluded: [],
            },
            comparisonTitle: 'Comparer les offres en détail',
            comparisonRows: [
                {
                    label: 'Calendrier et planification',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Photos avant/après obligatoires',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                { label: 'Checklists', starter: true, growth: true, pro: true },
                {
                    label: 'Notifications par e-mail',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Tableau de bord financier',
                    starter: false,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Rapports complets',
                    starter: false,
                    growth: false,
                    pro: true,
                },
                {
                    label: 'Support par e-mail (48h)',
                    starter: true,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Support WhatsApp (24h)',
                    starter: false,
                    growth: true,
                    pro: true,
                },
                {
                    label: 'Support WhatsApp prioritaire (2h)',
                    starter: false,
                    growth: false,
                    pro: true,
                },
            ],
        },
        faq: {
            eyebrow: 'Questions et réponses',
            title: 'Questions fréquentes',
            description: 'Tout ce qu’il faut savoir avant de commencer.',
            items: [
                {
                    question: 'À qui s’adresse ServiceFlow ?',
                    answer: 'ServiceFlow est conçu pour les entreprises de nettoyage professionnel qui veulent organiser leurs clients, leur équipe et leur activité quotidienne depuis un seul endroit, plutôt qu’avec des tableurs, des messages et des cahiers papier.',
                },
                {
                    question: 'Que puis-je gérer avec ServiceFlow ?',
                    answer: 'Tout votre quotidien : vos clients, votre équipe et ses rôles, votre catalogue de services et vos contrats récurrents, le planning et la réalisation des missions avec checklists et photos avant/après obligatoires, les rapports de réalisation, les factures et les paiements — tout depuis un seul tableau de bord.',
                },
                {
                    question: 'Puis-je inviter mon équipe ?',
                    answer: 'Oui. En tant que propriétaire ou manager, vous pouvez inviter des collaborateurs par e-mail, leur attribuer un rôle et gérer leur statut. Les invitations non acceptées expirent automatiquement après un certain délai.',
                },
                {
                    question:
                        'Les données de mon entreprise sont-elles protégées ?',
                    answer: 'Oui. Chaque entreprise dispose de son propre espace sécurisé et séparé. Vos clients, votre équipe et les informations de votre entreprise ne sont jamais mélangés avec ceux d’une autre entreprise utilisant ServiceFlow.',
                },
                {
                    question:
                        'Puis-je utiliser ServiceFlow sur mon téléphone ?',
                    answer: 'Oui. ServiceFlow fonctionne directement dans le navigateur de votre téléphone — rien à installer. L’interface s’adapte automatiquement aux petits écrans.',
                },
                {
                    question: 'Comment créer mon entreprise ?',
                    answer: 'Créez un compte ServiceFlow, puis créez votre entreprise en quelques étapes. Vous êtes automatiquement défini comme propriétaire, et vous pouvez inviter votre équipe immédiatement.',
                },
            ],
        },
        mobile: {
            eyebrow: 'Fonctionne en déplacement',
            title: 'Votre espace de travail, directement dans le navigateur de votre téléphone',
            description:
                'ServiceFlow fonctionne directement dans le navigateur de votre téléphone — aucune application séparée à installer. Les mêmes écrans que sur ordinateur s’adaptent automatiquement à un petit écran.',
            bullets: [
                'Consultez votre tableau de bord depuis n’importe où',
                'Gérez votre équipe en déplacement',
                'Aucune application native ni installation requise — ouvrez simplement votre navigateur',
            ],
            screenshotAlt:
                'Tableau de bord ServiceFlow affiché sur un écran de navigateur taille téléphone',
        },
        finalCta: {
            title: 'Prêt à mieux organiser votre entreprise de nettoyage ?',
            description:
                'Créez votre entreprise et invitez votre équipe en quelques minutes.',
            cta: 'Découvrir ServiceFlow',
        },
        contact: {
            eyebrow: 'Contact',
            title: 'Contactez-nous',
            description:
                'Une question sur ServiceFlow ? Nous sommes là pour vous aider.',
        },
        footer: {
            mission:
                'ServiceFlow est la plateforme tout-en-un qui aide les entreprises de nettoyage professionnel à organiser leurs clients, leur équipe et leur activité quotidienne au même endroit.',
            productHeading: 'Produit',
            accountHeading: 'Compte',
            productLinks: [
                { label: 'Fonctionnalités', href: '/#features' },
                { label: 'Avantages', href: '/#benefits' },
                { label: 'Produit', href: '/#product' },
                { label: 'Tarifs', href: '/pricing' },
                { label: 'FAQ', href: '/#faq' },
                { label: 'Contact', href: '/#contact' },
            ],
            accountLinks: [
                { label: 'Connexion', href: '/login' },
                { label: 'Inscription', href: '/register' },
            ],
            legalHeading: 'Mentions légales',
            legalLinks: [
                { label: 'Politique de confidentialité', href: '/privacy' },
                { label: 'Conditions d’utilisation', href: '/terms' },
                { label: 'Politique de remboursement', href: '/refund-policy' },
            ],
            copyright: 'ServiceFlow. Tous droits réservés.',
            founderCredit: 'Fondé par Abiola Romdone Eriola',
        },
    },
    en: {
        meta: {
            title: 'Cleaning business management software',
            description:
                'ServiceFlow helps professional cleaning companies manage clients, teams, schedules and jobs from one single platform.',
            keywords:
                'cleaning business software, cleaning company management software, cleaning service scheduling software, cleaning business CRM, cleaning company invoicing, ServiceFlow',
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
        contact: {
            eyebrow: 'Contact',
            title: 'Get in touch',
            description: "Questions about ServiceFlow? We're happy to help.",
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
