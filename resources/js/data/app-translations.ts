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
        send: string;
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
    appointmentStatus: {
        scheduled: string;
        confirmed: string;
        inProgress: string;
        awaitingValidation: string;
        completed: string;
        cancelled: string;
        noShow: string;
    };
    contractStatus: {
        active: string;
        paused: string;
        ended: string;
        cancelled: string;
    };
    invoiceStatus: {
        draft: string;
        issued: string;
        sent: string;
        paymentPendingVerification: string;
        paid: string;
        cancelled: string;
        overdue: string;
    };
    paymentDetails: {
        title: string;
        mobileMoney: string;
        beneficiary: string;
        bankTransfer: string;
        accountIban: string;
        payByCard: string;
        openPaymentLink: string;
        cashAccepted: string;
        contactToArrange: string;
    };
    paymentOneTap: {
        cash: string;
        mobileMoney: string;
        bankTransfer: string;
        cheque: string;
        card: string;
        other: string;
        choosePaymentMethod: string;
        somethingWentWrong: string;
        iPaidSendProof: string;
    };
    clientInvoices: {
        title: string;
        noInvoicesYet: string;
        due: string;
        pdf: string;
        verifyingPayment: string;
        payOnSite: string;
        payEmployeeCash: string;
        payTeamMemberCash: string;
        noActionNeeded: string;
    };
    journeyStep: {
        'Request sent': string;
        'Price set': string;
        'Awaiting payment': string;
        'Proof sent': string;
        'Payment confirmed': string;
        'Work in progress': string;
        'Work done': string;
        'Validated by company': string;
        'Invoice sent': string;
        Paid: string;
    };
    clientRequestWizard: {
        headTitle: string;
        back: string;
        cancel: string;
        stepService: string;
        stepSchedule: string;
        stepPayment: string;
        stepExtras: string;
        stepReview: string;
        searchPlaceholder: string;
        selectedCount: string;
        otherDescribeBelow: string;
        pickAsManyAsNeeded: string;
        otherNotInList: string;
        describeWhatYouNeed: string;
        asap: string;
        asapDescription: string;
        pickDateTime: string;
        pickDateTimeDescription: string;
        whoDoYouPay: string;
        cashToTeamMember: string;
        cashOnSiteDescription: string;
        payCompanyDirectly: string;
        payCompanyDescription: string;
        whenDoYouWantToPay: string;
        payBeforeWork: string;
        payBeforeWorkDescription: string;
        payAfterValidation: string;
        payAfterValidationDescription: string;
        voiceNote: string;
        optional: string;
        photosLabel: string;
        photosOptionalUpTo: string;
        addPhotos: string;
        anythingElseToAdd: string;
        anythingWeShouldKnow: string;
        request: string;
        when: string;
        payment: string;
        beforeWorkStarts: string;
        afterValidationShort: string;
        attached: string;
        photoCount: string;
        aVoiceNote: string;
        and: string;
        sendRequestNotice: string;
        sendRequest: string;
        continueButton: string;
    };
    clientMessages: {
        title: string;
        noMessagesYet: string;
        openServiceHint: string;
    };
    clientProfile: {
        title: string;
        yourDetails: string;
        name: string;
        email: string;
        phone: string;
        optional: string;
        address: string;
        save: string;
        password: string;
        currentPassword: string;
        newPassword: string;
        confirmNewPassword: string;
        updatePassword: string;
    };
    conversations: {
        owner: string;
        manager: string;
        teamMember: string;
        noOneToChatWith: string;
        back: string;
        noMessagesYet: string;
        writeMessage: string;
        send: string;
        chatTitle: string;
    };
    clientContracts: {
        title: string;
        noContractsYet: string;
        ongoing: string;
        acceptedOn: string;
        sign: string;
    };
    clientDashboard: {
        hello: string;
        newServiceRequest: string;
        searchPlaceholder: string;
        nextService: string;
        yourProvider: string;
        message: string;
        directions: string;
        estimatedPrice: string;
        confirm: string;
        reschedule: string;
        cancel: string;
        viewDetails: string;
        noServiceScheduled: string;
        bookWheneverNeeded: string;
        requiredActions: string;
        confirmYourService: string;
        pleaseConfirmScheduledTime: string;
        invoiceToPay: string;
        invoicesToPay: string;
        pleaseArrangePayment: string;
        popularServices: string;
        messageProviderTitle: string;
        theyllBeNotified: string;
    };
    clientAppointmentShow: {
        cancellationReason: string;
        workInProgressElapsed: string;
        actualDuration: string;
        assignedToJob: string;
        directions: string;
        notes: string;
        photos: string;
        jobPhoto: string;
        messages: string;
        messageTheTeam: string;
        history: string;
        noChangesRecorded: string;
        confirm: string;
        requestReschedule: string;
        requestCancellation: string;
        rescheduleDialogTitle: string;
        rescheduleDialogDescription: string;
        reschedulePlaceholder: string;
        back: string;
        sendRequest: string;
        cancelDialogTitle: string;
        cancelDialogDescription: string;
        cancelPlaceholder: string;
        messageDialogTitle: string;
        messageDialogDescription: string;
        messagePlaceholder: string;
    };
    clientAppointments: {
        title: string;
        request: string;
        waitingForResponse: string;
        priceOfferReceived: string;
        willSendPrice: string;
        priceOffered: string;
        when: string;
        teamMember: string;
        payNowTitle: string;
        verifyingPaymentSchedule: string;
        decline: string;
        acceptedPayLaterTitle: string;
        accept: string;
        upcoming: string;
        past: string;
        noUpcomingServices: string;
        noPastServices: string;
        requestWheneverNeeded: string;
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
            send: 'Envoyer',
        },
        organization: {
            heading: 'Organisation',
            description: 'Informations générales sur votre organisation',
            viewTeamMembers: "Voir l'équipe",
        },
        appointmentStatus: {
            scheduled: 'Planifiée',
            confirmed: 'Confirmée',
            inProgress: 'En cours',
            awaitingValidation: 'En attente de validation',
            completed: 'Terminée',
            cancelled: 'Annulée',
            noShow: 'Absence',
        },
        contractStatus: {
            active: 'Actif',
            paused: 'En pause',
            ended: 'Terminé',
            cancelled: 'Annulé',
        },
        invoiceStatus: {
            draft: 'Brouillon',
            issued: 'Émise',
            sent: 'Envoyée',
            paymentPendingVerification: 'Paiement à vérifier',
            paid: 'Payée',
            cancelled: 'Annulée',
            overdue: 'En retard',
        },
        paymentDetails: {
            title: 'Comment payer',
            mobileMoney: 'Mobile Money',
            beneficiary: 'Bénéficiaire',
            bankTransfer: 'Virement bancaire',
            accountIban: 'Compte / IBAN',
            payByCard: 'Payer par carte',
            openPaymentLink: 'Ouvrir le lien de paiement',
            cashAccepted: 'Les espèces sont acceptées.',
            contactToArrange: 'Contactez-nous pour organiser le paiement.',
        },
        paymentOneTap: {
            cash: 'Espèces',
            mobileMoney: 'Mobile Money',
            bankTransfer: 'Virement bancaire',
            cheque: 'Chèque',
            card: 'Carte',
            other: 'Autre',
            choosePaymentMethod: 'Veuillez indiquer comment vous avez payé.',
            somethingWentWrong: "Une erreur s'est produite.",
            iPaidSendProof: "J'ai payé — envoyer la preuve",
        },
        clientInvoices: {
            title: 'Factures',
            noInvoicesYet: 'Aucune facture pour le moment',
            due: 'Échéance',
            pdf: 'PDF',
            verifyingPayment:
                "Nous vérifions votre paiement — nous vous préviendrons dès qu'il sera confirmé.",
            payOnSite: 'Payer sur place',
            payEmployeeCash:
                'Payez {name} directement, en espèces, une fois le travail terminé.',
            payTeamMemberCash:
                "Payez le membre de l'équipe directement, en espèces, une fois le travail terminé.",
            noActionNeeded:
                'Aucune action requise ici — il confirmera avoir reçu le paiement.',
        },
        journeyStep: {
            'Request sent': 'Demande envoyée',
            'Price set': 'Prix fixé',
            'Awaiting payment': 'En attente de paiement',
            'Proof sent': 'Preuve envoyée',
            'Payment confirmed': 'Paiement confirmé',
            'Work in progress': 'Travail en cours',
            'Work done': 'Travail terminé',
            'Validated by company': "Validé par l'entreprise",
            'Invoice sent': 'Facture envoyée',
            Paid: 'Payée',
        },
        clientRequestWizard: {
            headTitle: 'Nouvelle demande de service',
            back: 'Retour',
            cancel: 'Annuler',
            stepService: 'Que souhaitez-vous faire nettoyer ?',
            stepSchedule: 'Quand ?',
            stepPayment: 'Comment allez-vous payer ?',
            stepExtras: 'Photo, note vocale et détails',
            stepReview: 'Vérifier et envoyer',
            searchPlaceholder: 'Rechercher (canapé, tapis, voiture...)',
            selectedCount: 'Sélectionné(s)',
            otherDescribeBelow: 'Autre (décrivez ci-dessous)',
            pickAsManyAsNeeded:
                "Choisissez autant d'éléments que nécessaire. Si l'entreprise ne propose pas quelque chose que vous avez choisi, elle vous répondra en message avec un prix ou refusera.",
            otherNotInList: 'Autre, non listé',
            describeWhatYouNeed:
                'Décrivez ce que vous souhaitez faire nettoyer...',
            asap: 'Dès que possible',
            asapDescription: "L'équipe choisit un horaire et vous le confirme.",
            pickDateTime: 'Choisir une date et une heure',
            pickDateTimeDescription: 'Indiquez-nous votre préférence.',
            whoDoYouPay: 'Qui payez-vous ?',
            cashToTeamMember: "Espèces au membre de l'équipe",
            cashOnSiteDescription:
                'Payez sur place, une fois le travail terminé.',
            payCompanyDirectly: "Payer l'entreprise directement",
            payCompanyDescription: "L'équipe vous indiquera comment faire.",
            whenDoYouWantToPay: 'Quand souhaitez-vous payer ?',
            payBeforeWork: 'Payer avant le début du travail',
            payBeforeWorkDescription:
                'Une fois le prix fixé, payez en premier et envoyez une preuve. La mission est planifiée dès que votre paiement est confirmé.',
            payAfterValidation: 'Payer après validation du travail',
            payAfterValidationDescription:
                "La mission est planifiée tout de suite. Vous payez une fois que l'entreprise a vérifié et validé le travail terminé.",
            voiceNote: 'Note vocale',
            optional: '(facultatif)',
            photosLabel: 'Photos',
            photosOptionalUpTo: "(facultatif, jusqu'à {max})",
            addPhotos: 'Ajouter des photos',
            anythingElseToAdd: 'Autre chose à ajouter ?',
            anythingWeShouldKnow:
                'Y a-t-il autre chose que nous devrions savoir ?',
            request: 'Demande',
            when: 'Quand',
            payment: 'Paiement',
            beforeWorkStarts: 'avant le début du travail',
            afterValidationShort: 'après validation',
            attached: 'Joint',
            photoCount: 'photo(s)',
            aVoiceNote: 'une note vocale',
            and: 'et',
            sendRequestNotice:
                "Envoyez votre demande à l'équipe. Elle répondra avec un prix ferme. Rien n'est confirmé tant que vous n'avez pas accepté.",
            sendRequest: 'Envoyer la demande',
            continueButton: 'Continuer',
        },
        clientMessages: {
            title: 'Messages',
            noMessagesYet: 'Aucun message pour le moment',
            openServiceHint:
                "Ouvrez un service et appuyez sur « Message » pour démarrer une conversation avec l'équipe.",
        },
        clientProfile: {
            title: 'Profil',
            yourDetails: 'Vos informations',
            name: 'Nom',
            email: 'E-mail',
            phone: 'Téléphone',
            optional: '(facultatif)',
            address: 'Adresse',
            save: 'Enregistrer',
            password: 'Mot de passe',
            currentPassword: 'Mot de passe actuel',
            newPassword: 'Nouveau mot de passe',
            confirmNewPassword: 'Confirmer le nouveau mot de passe',
            updatePassword: 'Mettre à jour le mot de passe',
        },
        conversations: {
            owner: 'Patron',
            manager: 'Manager',
            teamMember: "Membre de l'équipe",
            noOneToChatWith: 'Personne avec qui discuter pour le moment.',
            back: 'Retour',
            noMessagesYet: 'Aucun message pour le moment — dites bonjour !',
            writeMessage: 'Écrivez un message...',
            send: 'Envoyer',
            chatTitle: 'Discussion',
        },
        clientContracts: {
            title: 'Contrats',
            noContractsYet: 'Aucun contrat pour le moment',
            ongoing: 'en cours',
            acceptedOn: 'Accepté le',
            sign: 'Signer',
        },
        clientDashboard: {
            hello: 'Bonjour,',
            newServiceRequest: 'Nouvelle demande de service',
            searchPlaceholder:
                'Rechercher un service (ménage, repassage, jardinage...)',
            nextService: 'Prochain service',
            yourProvider: 'Votre prestataire',
            message: 'Message',
            directions: 'Itinéraire',
            estimatedPrice: 'Prix estimé :',
            confirm: 'Confirmer',
            reschedule: 'Reporter',
            cancel: 'Annuler',
            viewDetails: 'Voir les détails',
            noServiceScheduled: 'Aucun service planifié',
            bookWheneverNeeded:
                'Réservez un service dès que vous en avez besoin.',
            requiredActions: 'Actions requises',
            confirmYourService: 'Confirmez votre service',
            pleaseConfirmScheduledTime: "Veuillez confirmer l'horaire prévu",
            invoiceToPay: 'Facture à payer',
            invoicesToPay: 'Factures à payer',
            pleaseArrangePayment: 'Veuillez organiser le paiement',
            popularServices: 'Services populaires',
            messageProviderTitle: 'Écrire à votre prestataire',
            theyllBeNotified: 'Il/elle sera prévenu(e) tout de suite.',
        },
        clientAppointmentShow: {
            cancellationReason: "Motif d'annulation :",
            workInProgressElapsed: 'Travail en cours — temps écoulé',
            actualDuration: 'Durée réelle',
            assignedToJob: 'Assigné à votre mission',
            directions: 'Itinéraire',
            notes: 'Notes',
            photos: 'Photos',
            jobPhoto: 'Photo de la mission',
            messages: 'Messages',
            messageTheTeam: "Écrire à l'équipe",
            history: 'Historique',
            noChangesRecorded: 'Aucun changement enregistré.',
            confirm: 'Confirmer',
            requestReschedule: 'Demander un report',
            requestCancellation: 'Demander une annulation',
            rescheduleDialogTitle: 'Demander un report',
            rescheduleDialogDescription:
                "Nous préviendrons l'équipe tout de suite. Elle vous recontactera pour confirmer un nouvel horaire.",
            reschedulePlaceholder:
                'Nouvelle date/heure souhaitée, ou autre chose à préciser (facultatif)',
            back: 'Retour',
            sendRequest: 'Envoyer la demande',
            cancelDialogTitle: 'Demander une annulation',
            cancelDialogDescription:
                "Nous préviendrons l'équipe tout de suite et elle confirmera l'annulation avec vous.",
            cancelPlaceholder: 'Motif (facultatif)',
            messageDialogTitle: "Écrire à l'équipe",
            messageDialogDescription: 'Elle sera prévenue tout de suite.',
            messagePlaceholder: 'Écrivez votre message...',
        },
        clientAppointments: {
            title: 'Mes services',
            request: 'Demande',
            waitingForResponse: 'En attente de réponse',
            priceOfferReceived: 'Offre de prix reçue',
            willSendPrice:
                'Nous vous enverrons un prix ferme et un horaire dès que nous aurons examiné votre demande.',
            priceOffered: 'Prix proposé :',
            when: 'Quand :',
            teamMember: "Membre de l'équipe :",
            payNowTitle:
                'Payez maintenant pour confirmer cette mission — elle sera planifiée dès que votre paiement sera confirmé',
            verifyingPaymentSchedule:
                'Nous vérifions votre paiement — nous confirmerons et planifierons la mission dès son approbation.',
            decline: 'Refuser',
            acceptedPayLaterTitle:
                'Votre demande est acceptée — voici comment payer une fois le travail terminé',
            accept: 'Accepter',
            upcoming: 'À venir',
            past: 'Passées',
            noUpcomingServices: 'Aucun service à venir',
            noPastServices: 'Aucun service passé',
            requestWheneverNeeded:
                'Faites une demande de service dès que vous en avez besoin.',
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
            send: 'Send',
        },
        organization: {
            heading: 'Organization',
            description: 'General information about your organization',
            viewTeamMembers: 'View team members',
        },
        appointmentStatus: {
            scheduled: 'Scheduled',
            confirmed: 'Confirmed',
            inProgress: 'In progress',
            awaitingValidation: 'Awaiting validation',
            completed: 'Completed',
            cancelled: 'Cancelled',
            noShow: 'No-show',
        },
        contractStatus: {
            active: 'Active',
            paused: 'Paused',
            ended: 'Ended',
            cancelled: 'Cancelled',
        },
        invoiceStatus: {
            draft: 'Draft',
            issued: 'Issued',
            sent: 'Sent',
            paymentPendingVerification: 'Payment to verify',
            paid: 'Paid',
            cancelled: 'Cancelled',
            overdue: 'Overdue',
        },
        paymentDetails: {
            title: "How you'll pay",
            mobileMoney: 'Mobile Money',
            beneficiary: 'Beneficiary',
            bankTransfer: 'Bank transfer',
            accountIban: 'Account / IBAN',
            payByCard: 'Pay by card',
            openPaymentLink: 'Open payment link',
            cashAccepted: 'Cash is accepted.',
            contactToArrange: 'Please contact us to arrange payment.',
        },
        paymentOneTap: {
            cash: 'Cash',
            mobileMoney: 'Mobile Money',
            bankTransfer: 'Bank transfer',
            cheque: 'Cheque',
            card: 'Card',
            other: 'Other',
            choosePaymentMethod: 'Please choose how you paid.',
            somethingWentWrong: 'Something went wrong.',
            iPaidSendProof: "I've paid — send proof",
        },
        clientInvoices: {
            title: 'Invoices',
            noInvoicesYet: 'No invoices yet',
            due: 'Due',
            pdf: 'PDF',
            verifyingPayment:
                "We're verifying your payment — we'll let you know as soon as it's confirmed.",
            payOnSite: 'Pay on site',
            payEmployeeCash:
                'Pay {name} directly, in cash, once the job is done.',
            payTeamMemberCash:
                'Pay the team member directly, in cash, once the job is done.',
            noActionNeeded:
                "No action needed here — they'll confirm they received it.",
        },
        journeyStep: {
            'Request sent': 'Request sent',
            'Price set': 'Price set',
            'Awaiting payment': 'Awaiting payment',
            'Proof sent': 'Proof sent',
            'Payment confirmed': 'Payment confirmed',
            'Work in progress': 'Work in progress',
            'Work done': 'Work done',
            'Validated by company': 'Validated by company',
            'Invoice sent': 'Invoice sent',
            Paid: 'Paid',
        },
        clientRequestWizard: {
            headTitle: 'New service request',
            back: 'Back',
            cancel: 'Cancel',
            stepService: 'What do you need cleaned?',
            stepSchedule: 'When?',
            stepPayment: 'How will you pay?',
            stepExtras: 'Photo, voice note & details',
            stepReview: 'Review & send',
            searchPlaceholder: 'Search (sofa, carpet, car...)',
            selectedCount: 'Selected',
            otherDescribeBelow: 'Other (describe below)',
            pickAsManyAsNeeded:
                "Pick as many as you need. If the company doesn't offer something you picked, they'll reply in chat with a price or decline it.",
            otherNotInList: 'Other, not in the list',
            describeWhatYouNeed: 'Describe what you need cleaned...',
            asap: 'As soon as possible',
            asapDescription: 'The team picks a time and confirms with you.',
            pickDateTime: 'Pick a date and time',
            pickDateTimeDescription: "Tell us when you'd prefer.",
            whoDoYouPay: 'Who do you pay?',
            cashToTeamMember: 'Cash to the team member',
            cashOnSiteDescription: 'Pay on site, once the job is done.',
            payCompanyDirectly: 'Pay the company directly',
            payCompanyDescription: 'The team will tell you how.',
            whenDoYouWantToPay: 'When do you want to pay?',
            payBeforeWork: 'Pay before the work starts',
            payBeforeWorkDescription:
                'Once the price is set, pay first and send proof. The job is scheduled as soon as we confirm your payment.',
            payAfterValidation: 'Pay after the work is validated',
            payAfterValidationDescription:
                'The job is scheduled right away. Pay once the company reviews and validates the finished work.',
            voiceNote: 'Voice note',
            optional: '(optional)',
            photosLabel: 'Photos',
            photosOptionalUpTo: '(optional, up to {max})',
            addPhotos: 'Add photos',
            anythingElseToAdd: 'Anything else to add?',
            anythingWeShouldKnow: 'Anything we should know?',
            request: 'Request',
            when: 'When',
            payment: 'Payment',
            beforeWorkStarts: 'before the work starts',
            afterValidationShort: 'after validation',
            attached: 'Attached',
            photoCount: 'photo(s)',
            aVoiceNote: 'a voice note',
            and: 'and',
            sendRequestNotice:
                "Send your request to the team. They'll reply with a firm price. Nothing is confirmed until you accept it.",
            sendRequest: 'Send request',
            continueButton: 'Continue',
        },
        clientMessages: {
            title: 'Messages',
            noMessagesYet: 'No messages yet',
            openServiceHint:
                'Open a service and tap "Message" to start a conversation with the team.',
        },
        clientProfile: {
            title: 'Profile',
            yourDetails: 'Your details',
            name: 'Name',
            email: 'Email',
            phone: 'Phone',
            optional: '(optional)',
            address: 'Address',
            save: 'Save',
            password: 'Password',
            currentPassword: 'Current password',
            newPassword: 'New password',
            confirmNewPassword: 'Confirm new password',
            updatePassword: 'Update password',
        },
        conversations: {
            owner: 'Owner',
            manager: 'Manager',
            teamMember: 'Team member',
            noOneToChatWith: 'No one to chat with yet.',
            back: 'Back',
            noMessagesYet: 'No messages yet — say hello!',
            writeMessage: 'Write a message...',
            send: 'Send',
            chatTitle: 'Chat',
        },
        clientContracts: {
            title: 'Contracts',
            noContractsYet: 'No contracts yet',
            ongoing: 'ongoing',
            acceptedOn: 'Accepted',
            sign: 'Sign',
        },
        clientDashboard: {
            hello: 'Hello,',
            newServiceRequest: 'New service request',
            searchPlaceholder:
                'Search for a service (cleaning, ironing, gardening...)',
            nextService: 'Next service',
            yourProvider: 'Your provider',
            message: 'Message',
            directions: 'Directions',
            estimatedPrice: 'Estimated price:',
            confirm: 'Confirm',
            reschedule: 'Reschedule',
            cancel: 'Cancel',
            viewDetails: 'View details',
            noServiceScheduled: 'No service scheduled',
            bookWheneverNeeded: 'Book a service whenever you need us.',
            requiredActions: 'Required actions',
            confirmYourService: 'Confirm your service',
            pleaseConfirmScheduledTime: 'Please confirm the scheduled time',
            invoiceToPay: 'Invoice to pay',
            invoicesToPay: 'Invoices to pay',
            pleaseArrangePayment: 'Please arrange payment',
            popularServices: 'Popular services',
            messageProviderTitle: 'Message your provider',
            theyllBeNotified: "They'll be notified right away.",
        },
        clientAppointmentShow: {
            cancellationReason: 'Cancellation reason:',
            workInProgressElapsed: 'Work in progress — elapsed time',
            actualDuration: 'Actual duration',
            assignedToJob: 'Assigned to your job',
            directions: 'Directions',
            notes: 'Notes',
            photos: 'Photos',
            jobPhoto: 'Job photo',
            messages: 'Messages',
            messageTheTeam: 'Message the team',
            history: 'History',
            noChangesRecorded: 'No changes recorded.',
            confirm: 'Confirm',
            requestReschedule: 'Request reschedule',
            requestCancellation: 'Request cancellation',
            rescheduleDialogTitle: 'Request a reschedule',
            rescheduleDialogDescription:
                "We'll let the team know right away. They'll get back to you to confirm a new time.",
            reschedulePlaceholder:
                'Preferred new date/time, or anything else we should know (optional)',
            back: 'Back',
            sendRequest: 'Send request',
            cancelDialogTitle: 'Request a cancellation',
            cancelDialogDescription:
                "We'll let the team know right away and they'll confirm the cancellation with you.",
            cancelPlaceholder: 'Reason (optional)',
            messageDialogTitle: 'Message the team',
            messageDialogDescription: "They'll be notified right away.",
            messagePlaceholder: 'Type your message...',
        },
        clientAppointments: {
            title: 'My Services',
            request: 'Request',
            waitingForResponse: 'Waiting for a response',
            priceOfferReceived: 'Price offer received',
            willSendPrice:
                "We'll send you a firm price and a time as soon as we review your request.",
            priceOffered: 'Price offered:',
            when: 'When:',
            teamMember: 'Team member:',
            payNowTitle:
                "Pay now to confirm this job — it's scheduled as soon as we confirm your payment",
            verifyingPaymentSchedule:
                "We're verifying your payment — we'll confirm and schedule the job as soon as it's approved.",
            decline: 'Decline',
            acceptedPayLaterTitle:
                "Your request is accepted — here's how to pay once the job is done",
            accept: 'Accept',
            upcoming: 'Upcoming',
            past: 'Past',
            noUpcomingServices: 'No upcoming services',
            noPastServices: 'No past services yet',
            requestWheneverNeeded: 'Request a service whenever you need us.',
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

/**
 * `App\Support\JobJourneyStep::label()` renvoie toujours un libellé anglais fixe côté PHP, quel
 * que soit le choix FR/EN du client (purement côté navigateur, jamais synchronisé au backend) —
 * sans cette correspondance, ce libellé resterait en anglais même page entièrement en français,
 * exactement le mélange que le porteur du projet a demandé d'éviter partout.
 */
export function translateJourneyStep(
    strings: AppStrings,
    value: string | null,
): string | null {
    if (value === null) {
        return null;
    }

    return (strings.journeyStep as Record<string, string>)[value] ?? value;
}
