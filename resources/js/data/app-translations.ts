import type { LandingLanguage } from '@/data/landing-translations';

/**
 * Traduction FR/EN de l'application authentifiée (tableau de bord, portail client, portail
 * employé) — demande explicite du porteur du projet (2026-12-27) : le choix fait sur la page
 * d'accueil doit se propager ici. Réutilise exactement `LandingLanguage` et la même clé
 * `localStorage` que `landing-i18n.tsx` (voir `app-i18n.tsx`) plutôt qu'un second système
 * parallèle — un seul choix, un seul stockage, pour les deux.
 */
export type AppStrings = {
    common: {
        save: string;
        cancel: string;
        delete: string;
        edit: string;
        create: string;
        back: string;
        search: string;
        loading: string;
        actions: string;
        status: string;
        filter: string;
        clearFilters: string;
        noResults: string;
        confirm: string;
        close: string;
        view: string;
        download: string;
        submit: string;
        logOut: string;
        more: string;
        settings: string;
        light: string;
        dark: string;
        system: string;
    };
    ownerNav: {
        dashboard: string;
        home: string;
        jobs: string;
        requests: string;
        customers: string;
        services: string;
        contracts: string;
        checklists: string;
        invoices: string;
        payments: string;
        teamMembers: string;
        billing: string;
        chat: string;
        notifications: string;
    };
    clientNav: {
        home: string;
        myServices: string;
        chat: string;
        messages: string;
        invoices: string;
        contracts: string;
        profile: string;
    };
    languageToggle: {
        label: string;
        french: string;
        english: string;
    };
    organization: {
        heading: string;
        description: string;
        viewTeamMembers: string;
    };
    dashboard: {
        welcomeTitle: string;
        emptyOrgTitle: string;
        emptyOrgDescription: string;
        emptyOrgCta: string;
        activityCreatedOrg: string;
        activityInvited: string;
        activityResentInvite: string;
        activityRevokedInvite: string;
        activityJoined: string;
        activityRoleUpdated: string;
        activityDeactivated: string;
        activityReactivated: string;
        systemUser: string;
        greeting: string;
        atLimit: string;
        viewPlans: string;
        createJob: string;
        jobsToday: string;
        completedThisMonth: string;
        inProgress: string;
        needsReport: string;
        todaysJobs: string;
        jobsScheduledToday: string;
        noJobsToday: string;
        myEmployees: string;
        active: string;
        noTeamMembers: string;
        completedSuffix: string;
        viewAll: string;
        activityLast7Days: string;
        jobsCompletedPerDay: string;
        recentActivity: string;
        latestActions: string;
        noActivityYet: string;
        quickActions: string;
        manageTeamMembers: string;
        organizationSettings: string;
        unpaidInvoices: string;
        collectedThisMonth: string;
        noAddressOnFile: string;
        started: string;
        employeeActive: string;
        employeeSuspended: string;
        jobsUsed: string;
        employeesUsed: string;
    };
};

export const appTranslations: Record<LandingLanguage, AppStrings> = {
    fr: {
        common: {
            save: 'Enregistrer',
            cancel: 'Annuler',
            delete: 'Supprimer',
            edit: 'Modifier',
            create: 'Créer',
            back: 'Retour',
            search: 'Rechercher',
            loading: 'Chargement…',
            actions: 'Actions',
            status: 'Statut',
            filter: 'Filtrer',
            clearFilters: 'Effacer les filtres',
            noResults: 'Aucun résultat',
            confirm: 'Confirmer',
            close: 'Fermer',
            view: 'Voir',
            download: 'Télécharger',
            submit: 'Envoyer',
            logOut: 'Déconnexion',
            more: 'Plus',
            settings: 'Paramètres',
            light: 'Clair',
            dark: 'Sombre',
            system: 'Système',
        },
        organization: {
            heading: 'Organisation',
            description: 'Informations générales sur votre organisation',
            viewTeamMembers: "Voir l'équipe",
        },
        dashboard: {
            welcomeTitle: 'Bienvenue sur ServiceFlow',
            emptyOrgTitle: 'Créez votre organisation',
            emptyOrgDescription:
                "Vous n'appartenez encore à aucune organisation. Créez la vôtre pour commencer à inviter votre équipe et gérer votre activité.",
            emptyOrgCta: 'Créer mon organisation',
            activityCreatedOrg: "a créé l'organisation",
            activityInvited: 'a envoyé une invitation',
            activityResentInvite: 'a renvoyé une invitation',
            activityRevokedInvite: 'a révoqué une invitation',
            activityJoined: "a rejoint l'organisation",
            activityRoleUpdated: 'a modifié un rôle',
            activityDeactivated: 'a désactivé un membre',
            activityReactivated: 'a réactivé un membre',
            systemUser: 'Système',
            greeting: 'Bonjour {name}, voici votre journée',
            atLimit:
                'Vous avez atteint votre limite de missions. Découvrez les autres formules.',
            viewPlans: 'Voir les formules',
            createJob: 'Créer une mission',
            jobsToday: "Missions aujourd'hui",
            completedThisMonth: 'Terminées ce mois-ci',
            inProgress: 'En cours',
            needsReport: 'Rapport à faire',
            todaysJobs: 'Missions du jour',
            jobsScheduledToday: "planifiée(s) aujourd'hui",
            noJobsToday: "Aucune mission prévue aujourd'hui.",
            myEmployees: 'Mes employés',
            active: 'actif(s)',
            noTeamMembers: "Pas encore de membre d'équipe.",
            completedSuffix: 'terminée(s)',
            viewAll: 'Tout voir',
            activityLast7Days: 'Activité des 7 derniers jours',
            jobsCompletedPerDay: 'Missions terminées par jour',
            recentActivity: 'Activité récente',
            latestActions: 'Dernières actions sur votre organisation',
            noActivityYet: 'Aucune activité pour le moment.',
            quickActions: 'Actions rapides',
            manageTeamMembers: "Gérer l'équipe",
            organizationSettings: "Paramètres de l'organisation",
            unpaidInvoices: 'Factures impayées',
            collectedThisMonth: 'Encaissé ce mois-ci',
            noAddressOnFile: 'Aucune adresse enregistrée',
            started: 'démarré à',
            employeeActive: 'Actif',
            employeeSuspended: 'Suspendu',
            jobsUsed: 'missions utilisées',
            employeesUsed: 'employés utilisés',
        },
        ownerNav: {
            dashboard: 'Tableau de bord',
            home: 'Accueil',
            jobs: 'Missions',
            requests: 'Demandes',
            customers: 'Clients',
            services: 'Services',
            contracts: 'Contrats',
            checklists: 'Checklists',
            invoices: 'Factures',
            payments: 'Paiements',
            teamMembers: 'Équipe',
            billing: 'Abonnement',
            chat: 'Discussion',
            notifications: 'Notifications',
        },
        clientNav: {
            home: 'Accueil',
            myServices: 'Mes services',
            chat: 'Discussion',
            messages: 'Messages',
            invoices: 'Factures',
            contracts: 'Contrats',
            profile: 'Profil',
        },
        languageToggle: {
            label: 'Langue',
            french: 'Français',
            english: 'Anglais',
        },
    },
    en: {
        common: {
            save: 'Save',
            cancel: 'Cancel',
            delete: 'Delete',
            edit: 'Edit',
            create: 'Create',
            back: 'Back',
            search: 'Search',
            loading: 'Loading…',
            actions: 'Actions',
            status: 'Status',
            filter: 'Filter',
            clearFilters: 'Clear filters',
            noResults: 'No results',
            confirm: 'Confirm',
            close: 'Close',
            view: 'View',
            download: 'Download',
            submit: 'Submit',
            logOut: 'Log out',
            more: 'More',
            settings: 'Settings',
            light: 'Light',
            dark: 'Dark',
            system: 'System',
        },
        organization: {
            heading: 'Organization',
            description: 'General information about your organization',
            viewTeamMembers: 'View team members',
        },
        dashboard: {
            welcomeTitle: 'Welcome to ServiceFlow',
            emptyOrgTitle: 'Create your organization',
            emptyOrgDescription:
                "You don't belong to any organization yet. Create yours to start inviting your team and running your business.",
            emptyOrgCta: 'Create my organization',
            activityCreatedOrg: 'created the organization',
            activityInvited: 'sent an invitation',
            activityResentInvite: 'resent an invitation',
            activityRevokedInvite: 'revoked an invitation',
            activityJoined: 'joined the organization',
            activityRoleUpdated: 'updated a role',
            activityDeactivated: 'deactivated a team member',
            activityReactivated: 'reactivated a team member',
            systemUser: 'System',
            greeting: "Hi {name}, here's your day",
            atLimit: "You've reached your job limit. Discover the other plans.",
            viewPlans: 'View plans',
            createJob: 'Create a job',
            jobsToday: 'Jobs today',
            completedThisMonth: 'Completed this month',
            inProgress: 'In progress',
            needsReport: 'Needs a report',
            todaysJobs: "Today's jobs",
            jobsScheduledToday: 'scheduled today',
            noJobsToday: 'No jobs scheduled today.',
            myEmployees: 'My employees',
            active: 'active',
            noTeamMembers: 'No team members yet.',
            completedSuffix: 'completed',
            viewAll: 'View all',
            recentActivity: 'Recent activity',
            activityLast7Days: 'Activity over the last 7 days',
            jobsCompletedPerDay: 'Jobs completed per day',
            latestActions: 'Latest actions on your organization',
            noActivityYet: 'No activity yet.',
            quickActions: 'Quick actions',
            manageTeamMembers: 'Manage team members',
            organizationSettings: 'Organization settings',
            unpaidInvoices: 'Unpaid invoices',
            collectedThisMonth: 'Collected this month',
            noAddressOnFile: 'No address on file',
            started: 'started',
            employeeActive: 'Active',
            employeeSuspended: 'Suspended',
            jobsUsed: 'jobs used',
            employeesUsed: 'employees used',
        },
        ownerNav: {
            dashboard: 'Dashboard',
            home: 'Home',
            jobs: 'Jobs',
            requests: 'Requests',
            customers: 'Customers',
            services: 'Services',
            contracts: 'Contracts',
            checklists: 'Checklists',
            invoices: 'Invoices',
            payments: 'Payments',
            teamMembers: 'Team members',
            billing: 'Billing',
            chat: 'Chat',
            notifications: 'Notifications',
        },
        clientNav: {
            home: 'Home',
            myServices: 'My Services',
            chat: 'Chat',
            messages: 'Messages',
            invoices: 'Invoices',
            contracts: 'Contracts',
            profile: 'Profile',
        },
        languageToggle: {
            label: 'Language',
            french: 'French',
            english: 'English',
        },
    },
};
