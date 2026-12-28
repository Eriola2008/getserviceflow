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
        questionSuffix: string;
        optional: string;
        name: string;
        showPassword: string;
        hidePassword: string;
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
    breadcrumbLabels: Record<string, string>;
    settingsLayout: {
        heading: string;
        description: string;
    };
    settingsAppearance: {
        srOnlyTitle: string;
        title: string;
        description: string;
    };
    settingsMailTest: {
        title: string;
        description: string;
        activeMailer: string;
        from: string;
        logMailerWarningPrefix: string;
        logMailerWarningMiddle: string;
        logMailerWarningMiddle2: string;
        logMailerWarningSuffix: string;
        sendTestEmailTo: string;
        sendTestEmail: string;
        successNote: string;
    };
    settingsProfile: {
        title: string;
        description: string;
        emailAddress: string;
        fullNamePlaceholder: string;
        emailAddressPlaceholder: string;
        save: string;
    };
    deleteUser: {
        title: string;
        description: string;
        warning: string;
        warningDescription: string;
        deleteAccount: string;
        confirmTitle: string;
        confirmDescription: string;
        password: string;
        cancel: string;
    };
    settingsSecurity: {
        title: string;
        updatePasswordTitle: string;
        updatePasswordDescription: string;
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
        save: string;
    };
    twoFactorAuth: {
        title: string;
        description: string;
        enabledInfo: string;
        disable2fa: string;
        disabledInfo: string;
        continueSetup: string;
        enable2fa: string;
    };
    twoFactorRecoveryCodes: {
        title: string;
        description: string;
        hideCodes: string;
        viewCodes: string;
        regenerateCodes: string;
        loadingLabel: string;
        recoveryCodesLabel: string;
        regenerateWarningPrefix: string;
        regenerateWarningBold: string;
        regenerateWarningSuffix: string;
    };
    twoFactorSetupModal: {
        enabledTitle: string;
        enabledDescription: string;
        close: string;
        verifyTitle: string;
        verifyDescription: string;
        continueLabel: string;
        enableTitle: string;
        enableDescription: string;
        orEnterManually: string;
        back: string;
        confirm: string;
    };
    alertError: {
        defaultTitle: string;
    };
    managePasskeys: {
        title: string;
        description: string;
        noPasskeysYet: string;
        addPasskeyHint: string;
    };
    passkeyItem: {
        remove: string;
        removePasskeyTitle: string;
        removePasskeyConfirmPrefix: string;
        removePasskeyConfirmSuffix: string;
        cancel: string;
        removing: string;
        removePasskey: string;
        addedPrefix: string;
        lastUsedPrefix: string;
    };
    passkeyRegister: {
        notSupported: string;
        addPasskey: string;
        passkeyName: string;
        passkeyNamePlaceholder: string;
        nameHint: string;
        registering: string;
        registerPasskey: string;
        cancel: string;
    };
    passkeyVerify: {
        signInWithPasskey: string;
        authenticating: string;
        orContinueWithEmail: string;
    };
    organization: {
        heading: string;
        description: string;
        viewTeamMembers: string;
    };
    organizationChoosePlan: {
        headTitle: string;
        trialNoticePrefix: string;
        trialNoticeMiddle: string;
        trialNoticeSuffix: string;
        noTrialNotice: string;
        mostPopular: string;
        perMonth: string;
        teamMembersSuffix: string;
        unlimited: string;
        jobsPerMonthSuffix: string;
        startTrialPrefix: string;
        startTrialSuffix: string;
        continueLabel: string;
    };
    organizationRoles: {
        owner: string;
        manager: string;
        employee: string;
    };
    organizationStatusBadges: {
        memberActive: string;
        memberSuspended: string;
        memberRemoved: string;
        invitationPending: string;
        invitationAccepted: string;
        invitationRevoked: string;
        invitationExpired: string;
    };
    invitationRowActions: {
        resendInvitation: string;
        revokeInvitation: string;
        revokeTitle: string;
        revokeDescriptionPrefix: string;
        revokeDescriptionSuffix: string;
        back: string;
        revokeInvitationButton: string;
    };
    memberRowActions: {
        ownerPlaceholder: string;
        deactivate: string;
        reactivate: string;
        deactivateTooltip: string;
        reactivateTooltip: string;
        deactivateTitlePrefix: string;
        reactivateTitlePrefix: string;
        titleSuffix: string;
        deactivateDescription: string;
        reactivateDescription: string;
        back: string;
    };
    inviteCollaboratorDialog: {
        inviteButton: string;
        title: string;
        description: string;
        emailAddress: string;
        role: string;
        cancel: string;
        sendInvitation: string;
    };
    organizationCollaborators: {
        headTitle: string;
        membersAndInvitationsForPrefix: string;
        membersTitle: string;
        memberCountSingular: string;
        memberCountPlural: string;
        inThisOrganization: string;
        noMembersYet: string;
        colName: string;
        colStatus: string;
        colJobTitle: string;
        colAddedOn: string;
        colRoleActions: string;
        pendingInvitationsTitle: string;
        invitationCountSingular: string;
        invitationCountPlural: string;
        notYetAccepted: string;
        noPendingInvitations: string;
        colEmail: string;
        colRole: string;
        colExpiresOn: string;
        colActions: string;
        invitationHistoryTitle: string;
    };
    organizationCreate: {
        headTitle: string;
        businessName: string;
        businessNamePlaceholder: string;
        businessEmail: string;
        businessEmailPlaceholder: string;
        phone: string;
        address: string;
        country: string;
        selectACountry: string;
        city: string;
        timeZone: string;
        selectATimeZone: string;
        timezoneNotice: string;
        timezoneMultiZoneNotice: string;
        currency: string;
        selectACurrency: string;
        currencyNotice: string;
        postalCode: string;
        createMyOrganization: string;
    };
    authLayoutText: Record<string, string>;
    organizationEdit: {
        headTitle: string;
        statusActive: string;
        statusSuspended: string;
        statusArchived: string;
        businessName: string;
        legalName: string;
        email: string;
        phone: string;
        address: string;
        country: string;
        selectACountry: string;
        city: string;
        timeZone: string;
        timezoneNotice: string;
        timezoneMultiZoneNotice: string;
        currency: string;
        currencyNotice: string;
        postalCode: string;
        paymentDetailsTitle: string;
        paymentDetailsDescription: string;
        whoGetsPaid: string;
        optionalDefault: string;
        letClientChoose: string;
        companyOption: string;
        teamMemberCashOption: string;
        whoGetsPaidHint: string;
        mobileMoneyNetwork: string;
        mobileMoneyNetworkPlaceholder: string;
        mobileMoneyNumber: string;
        mobileMoneyAccountName: string;
        bankName: string;
        bankAccountName: string;
        bankAccountNumber: string;
        cashAccepted: string;
        paymentInstructions: string;
        paymentInstructionsPlaceholder: string;
        save: string;
        beneficiaryName: string;
        readOnlyNotice: string;
        mobileMoneyAccountsTitle: string;
        addMobileMoneyAccount: string;
        removeAccount: string;
        bankTransferTitle: string;
        paypalTitle: string;
        paypalLinkOrEmail: string;
        paypalPlaceholder: string;
        activeToggle: string;
        noActivePaymentMethodBanner: string;
        noActivePaymentMethodSummary: string;
    };
    notificationsIndex: {
        description: string;
        markAllAsRead: string;
        noNotificationsYet: string;
    };
    authLogin: {
        headTitle: string;
        tooManyAttempts: string;
        genericError: string;
        emailAddress: string;
        emailPlaceholder: string;
        password: string;
        forgotPassword: string;
        passwordPlaceholder: string;
        rememberMe: string;
        signIn: string;
        noAccountPrefix: string;
        createAnAccount: string;
    };
    authRegister: {
        headTitle: string;
        fullName: string;
        fullNamePlaceholder: string;
        emailAddress: string;
        emailPlaceholder: string;
        password: string;
        passwordPlaceholder: string;
        confirmPassword: string;
        confirmPasswordPlaceholder: string;
        createMyAccount: string;
        alreadyHaveAccountPrefix: string;
        signIn: string;
    };
    authForgotPassword: {
        headTitle: string;
        emailAddress: string;
        emailPlaceholder: string;
        sendResetLink: string;
        orReturnTo: string;
        signIn: string;
    };
    authResetPassword: {
        headTitle: string;
        description: string;
        emailAddress: string;
        newPassword: string;
        passwordPlaceholder: string;
        confirmPassword: string;
        confirmPasswordPlaceholder: string;
        resetPassword: string;
    };
    authConfirmPassword: {
        headTitle: string;
        passkeyLabel: string;
        passkeyLoadingLabel: string;
        orSeparator: string;
        password: string;
        passwordPlaceholder: string;
        confirmPassword: string;
    };
    authTwoFactorChallenge: {
        headTitle: string;
        recoveryCodeTitle: string;
        recoveryCodeDescription: string;
        useAuthCodeToggle: string;
        authCodeTitle: string;
        authCodeDescription: string;
        useRecoveryCodeToggle: string;
        recoveryCodePlaceholder: string;
        continueButton: string;
        orYouCanPrefix: string;
    };
    clientGuestLanding: {
        headTitle: string;
        accountStepIntro: string;
        fullName: string;
        fullNamePlaceholder: string;
        emailAddress: string;
        emailPlaceholder: string;
        password: string;
        passwordPlaceholder: string;
        confirmPassword: string;
        confirmPasswordPlaceholder: string;
        continueButton: string;
        alreadyHaveAccountPrefix: string;
        logIn: string;
        companyStepIntro: string;
        searchPlaceholder: string;
        noCompaniesFound: string;
        sendRequest: string;
    };
    clientAcceptInvitation: {
        invalidHeadTitle: string;
        setupHeadTitle: string;
        invalidTitle: string;
        invalidDescription: string;
        backToSignIn: string;
        welcomePrefix: string;
        welcomeSuffix: string;
        password: string;
        passwordPlaceholder: string;
        confirmPassword: string;
        confirmPasswordPlaceholder: string;
        activateButton: string;
    };
    clientJoinRequestStatus: {
        headTitle: string;
        declinedTitleSuffix: string;
        declinedDescription: string;
        waitingTitle: string;
        waitingDescriptionJoinPrefix: string;
        waitingDescriptionSentSuffix: string;
        onDatePrefix: string;
        waitingDescriptionTail: string;
        browseOtherCompanies: string;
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
        bankTransfer: string;
        paypal: string;
        cashAccepted: string;
        contactToArrange: string;
        copyButton: string;
        copiedFeedback: string;
        notConfiguredYet: string;
    };
    paymentOneTap: {
        cash: string;
        mobileMoney: string;
        bankTransfer: string;
        cheque: string;
        card: string;
        paypal: string;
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
    ownerAppointments: {
        myJobsTitle: string;
        jobsTitle: string;
        jobsDescription: string;
        calendar: string;
        addAJob: string;
        pendingRequestsNotice: string;
        review: string;
        awaitingValidationNotice: string;
        tabAll: string;
        tabNoShows: string;
        customer: string;
        service: string;
        teamMember: string;
        allCustomers: string;
        allServices: string;
        allTeamMembers: string;
        colDate: string;
        colTime: string;
        colCustomer: string;
        colService: string;
        colTeamMember: string;
        colDuration: string;
        colStatus: string;
        colActions: string;
        jobsCount: string;
        noJobsForYou: string;
        noJobsYet: string;
        noTeamMemberAssigned: string;
        openJob: string;
    };
    transitionActions: {
        confirm: string;
        confirmTitle: string;
        confirmDescription: string;
        noShow: string;
        noShowTitle: string;
        noShowDescription: string;
        start: string;
        complete: string;
        completeTitle: string;
        completeDescription: string;
        notes: string;
        optional: string;
        validate: string;
        validateTitle: string;
        validateDescription: string;
        sendBackForCorrection: string;
        correctionTitle: string;
        correctionDescription: string;
        reason: string;
        reasonOptional: string;
        reschedule: string;
        rescheduleTitle: string;
        rescheduleDescription: string;
        newDateTime: string;
        cancel: string;
        cancelTitle: string;
        cancelDescription: string;
        cancelJob: string;
        back: string;
        sendBack: string;
    };
    appointmentForm: {
        addJobTitle: string;
        addJobDescription: string;
        customerAndService: string;
        linkedContract: string;
        optional: string;
        noContractOneOff: string;
        customer: string;
        selectCustomer: string;
        service: string;
        selectActiveService: string;
        noDefaultPrice: string;
        minSuffix: string;
        title: string;
        scheduling: string;
        startDateTime: string;
        estimatedEndTime: string;
        selectServiceAndDate: string;
        teamMember: string;
        notAssignedYet: string;
        oneTeamMemberHint: string;
        address: string;
        whereJobTakesPlace: string;
        additionalInfo: string;
        notes: string;
        createJob: string;
        cancel: string;
    };
    clientMessagesCard: {
        title: string;
        noMessagesYet: string;
        replyPlaceholder: string;
        send: string;
    };
    internalMessagesCard: {
        title: string;
        visibilityNote: string;
        noNotesYet: string;
        leaveNotePlaceholder: string;
        send: string;
    };
    priceAdjustment: {
        title: string;
        statusPending: string;
        statusApproved: string;
        statusDeclined: string;
        explainer: string;
        proposedPrice: string;
        proposedBy: string;
        reason: string;
        declineReason: string;
        proposeDifferentPrice: string;
        approve: string;
        decline: string;
        proposeTitle: string;
        proposeDescription: string;
        newPrice: string;
        back: string;
        sendForReview: string;
        approveTitle: string;
        approveDescriptionPrefix: string;
        approveDescriptionSuffix: string;
        correctedPriceOptional: string;
        declineTitle: string;
        declineDescription: string;
    };
    appointmentAssignments: {
        noneAssignedYet: string;
        remove: string;
        assignTeamMember: string;
        assign: string;
    };
    cameraCaptureDialog: {
        cameraNotAccessible: string;
        cameraAccessDenied: string;
        retake: string;
        usePhoto: string;
        capture: string;
        done: string;
    };
    appointmentPhotos: {
        delete: string;
        noPhotoYet: string;
        takeAPhoto: string;
        takeAnotherPhoto: string;
        beforeLabel: string;
        afterLabel: string;
        safetyNotice: string;
        doneStartJob: string;
        doneFinishJob: string;
        otherPhotos: string;
        deleteThisPhoto: string;
        actionIsPermanent: string;
        photoCountSingular: string;
        photoCountPlural: string;
    };
    appointmentCalendar: {
        headTitle: string;
        title: string;
        description: string;
        list: string;
        addJob: string;
        add: string;
        today: string;
        viewDay: string;
        viewWeek: string;
        viewMonth: string;
        weekdayMon: string;
        weekdayTue: string;
        weekdayWed: string;
        weekdayThu: string;
        weekdayFri: string;
        weekdaySat: string;
        weekdaySun: string;
        teamMemberPlaceholder: string;
        allTeamMembers: string;
        statusPlaceholder: string;
        allStatuses: string;
        more: string;
        noJobsThisMonth: string;
        nothingScheduled: string;
        noJobsOnThisDay: string;
    };
    reportCreate: {
        correctReportHeadTitle: string;
        submitReportHeadTitle: string;
        correctTheReport: string;
        submitAJobReport: string;
        correctionNotice: string;
        checklist: string;
        noChecklistPlaceholder: string;
        compliant: string;
        commentOptional: string;
        notesPlaceholder: string;
        photosAutoAttachedNotice: string;
        submitCorrection: string;
        submitReport: string;
    };
    appointmentDetail: {
        createInvoice: string;
        cancellationReason: string;
        rescheduledTo: string;
        aNewJob: string;
        customer: string;
        name: string;
        phone: string;
        address: string;
        generalInformation: string;
        title: string;
        notes: string;
        optional: string;
        whereJobTakesPlace: string;
        scheduledStart: string;
        scheduledEnd: string;
        actualStart: string;
        actualEnd: string;
        elapsedTime: string;
        actualDuration: string;
        price: string;
        taxRate: string;
        save: string;
        cancel: string;
        assignedTeamMembers: string;
        photos: string;
        jobReports: string;
        submitAReport: string;
        noReportYet: string;
        reportOnlyAfterCompleted: string;
        correction: string;
        initialReport: string;
        correct: string;
        photosAttached: string;
        history: string;
        noChangesRecorded: string;
    };
    ownerRequests: {
        title: string;
        description: string;
        statusPending: string;
        statusAwaitingPriceAcceptance: string;
        statusApproved: string;
        statusDeclined: string;
        cashToTeamMember: string;
        payCompanyDirectly: string;
        notSpecified: string;
        noPendingRequests: string;
        preferred: string;
        preferredAsap: string;
        customerProposed: string;
        payment: string;
        requestAttachment: string;
        offerAPrice: string;
        decline: string;
        asSoonAsPossible: string;
        offered: string;
        editPrice: string;
        editPriceOfferTitle: string;
        sendPriceOfferTitle: string;
        editOfferDescription: string;
        sendOfferDescription: string;
        finalPrice: string;
        dateAndTime: string;
        teamMember: string;
        selectTeamMember: string;
        back: string;
        sendUpdatedOffer: string;
        sendOffer: string;
        declineRequestTitle: string;
        customerWillBeNotified: string;
        reasonOptional: string;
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
        planLabelPrefix: string;
        employeesUsed: string;
    };
    customerStatus: {
        active: string;
        archived: string;
    };
    customerPortalStatus: {
        notInvited: string;
        invited: string;
        active: string;
    };
    activeInactiveStatus: {
        active: string;
        inactive: string;
    };
    customersIndex: {
        headTitle: string;
        title: string;
        description: string;
        addCustomer: string;
        joinRequestWaitingSingular: string;
        joinRequestWaitingPlural: string;
        accept: string;
        decline: string;
        searchPlaceholder: string;
        colCustomer: string;
        colNo: string;
        colPhone: string;
        colEmail: string;
        colCreatedOn: string;
        noCustomerMatch: string;
        noCustomersYet: string;
        customerCountSingular: string;
        customerCountPlural: string;
        tabActive: string;
        tabArchived: string;
        tabAll: string;
    };
    customersForm: {
        nameLabel: string;
        emailLabel: string;
        emailInviteNotice: string;
        phoneLabel: string;
        addressLabel: string;
        notesLabel: string;
        photoConsentLabel: string;
        duplicateWarningTitle: string;
        duplicateWarningBodyCreate: string;
        duplicateWarningBodyEdit: string;
        createAnyway: string;
        saveAnyway: string;
    };
    customersCreate: {
        headTitle: string;
        title: string;
        description: string;
        submit: string;
    };
    customersEdit: {
        editHeadTitlePrefix: string;
        customerNumberPrefix: string;
        portalAccessLabel: string;
        portalActiveNotice: string;
        portalInvitedNotice: string;
        portalNotInvitedWithEmail: string;
        portalNotInvitedNoEmail: string;
        resendInvitation: string;
        sendInvitation: string;
    };
    customerRowActions: {
        editTooltip: string;
        archiveLabel: string;
        restoreLabel: string;
        archiveTooltip: string;
        restoreTooltip: string;
        archiveTitlePrefix: string;
        restoreTitlePrefix: string;
        archiveDescription: string;
        restoreDescription: string;
    };
    servicesIndex: {
        headTitle: string;
        title: string;
        description: string;
        addService: string;
        searchPlaceholder: string;
        colName: string;
        colDuration: string;
        colPrice: string;
        colTax: string;
        notSet: string;
        minutesSuffix: string;
        noServiceMatch: string;
        noServicesYet: string;
        serviceCountSingular: string;
        serviceCountPlural: string;
        tabActive: string;
        tabInactive: string;
        tabAll: string;
    };
    servicesForm: {
        nameLabel: string;
        descriptionLabel: string;
        iconLabel: string;
        referencePriceLabel: string;
        referencePricePlaceholder: string;
        currencyLabel: string;
        priceNeverShownNotice: string;
        taxRateLabel: string;
        estimatedDurationLabel: string;
        whoCanSeeTitle: string;
        allCustomersLabel: string;
        allCustomersDescription: string;
        specificCustomersLabel: string;
        specificCustomersDescription: string;
        customersLabel: string;
        noCustomersYet: string;
    };
    servicesCreate: {
        headTitle: string;
        title: string;
        description: string;
        quickAddTitle: string;
        quickAddNotice: string;
        activeAsCreatedLabel: string;
        submit: string;
    };
    servicesEdit: {
        editDescription: string;
        statusManagedNotice: string;
    };
    serviceRowActions: {
        editTooltip: string;
        deactivateLabel: string;
        reactivateLabel: string;
        deactivateTooltip: string;
        reactivateTooltip: string;
        deactivateTitlePrefix: string;
        reactivateTitlePrefix: string;
        deactivateDescription: string;
        reactivateDescription: string;
    };
    contractFrequency: {
        once: string;
        daily: string;
        weekly: string;
        monthly: string;
    };
    contractsIndex: {
        headTitle: string;
        title: string;
        description: string;
        addContract: string;
        colCustomer: string;
        colService: string;
        colTitle: string;
        colPrice: string;
        colFrequency: string;
        colStart: string;
        colEnd: string;
        noContractsYet: string;
        contractCountSingular: string;
        contractCountPlural: string;
        tabAll: string;
        tabActive: string;
        tabPaused: string;
        tabEnded: string;
        tabCancelled: string;
        customerPlaceholder: string;
        allCustomers: string;
        servicePlaceholder: string;
        allServices: string;
        frequencyPlaceholder: string;
        allFrequencies: string;
        editTooltip: string;
    };
    contractsForm: {
        customerAndServiceTitle: string;
        customerLabel: string;
        selectCustomerPlaceholder: string;
        serviceLabel: string;
        selectServicePlaceholder: string;
        titleLabel: string;
        pricingTitle: string;
        priceLabel: string;
        taxRateLabel: string;
        currencyLabel: string;
        pricingHintCreate: string;
        recurrenceTitle: string;
        frequencyLabel: string;
        jobDateLabel: string;
        intervalLabel: string;
        intervalUnitDays: string;
        intervalUnitWeeks: string;
        intervalUnitMonths: string;
        daysOfWeekLabel: string;
        weekdayMon: string;
        weekdayTue: string;
        weekdayWed: string;
        weekdayThu: string;
        weekdayFri: string;
        weekdaySat: string;
        weekdaySun: string;
        dayOfMonthLabel: string;
        dayOfMonthHint: string;
        startTimeLabel: string;
        ruleStartDateLabel: string;
        ruleEndDateLabel: string;
        datesAndNotesTitle: string;
        contractStartDateLabel: string;
        endDateLabel: string;
        notesLabel: string;
        submitCreate: string;
    };
    contractsCreate: {
        headTitle: string;
        title: string;
        description: string;
    };
    contractsEdit: {
        editHeadTitlePrefix: string;
        terminalNoticePrefix: string;
        terminalNoticeEnded: string;
        terminalNoticeCancelled: string;
        terminalNoticeSuffix: string;
    };
    contractTransitionActions: {
        pauseLabel: string;
        resumeLabel: string;
        endLabel: string;
        cancelLabel: string;
        pauseTitlePrefix: string;
        resumeTitlePrefix: string;
        endTitlePrefix: string;
        cancelTitlePrefix: string;
        pauseDescription: string;
        resumeDescription: string;
        endDescription: string;
        cancelDescription: string;
    };
    checklistsIndex: {
        headTitle: string;
        title: string;
        description: string;
        addChecklist: string;
        colName: string;
        colAssociatedService: string;
        colItems: string;
        generic: string;
        itemSuffix: string;
        noChecklistsYet: string;
        checklistCountSingular: string;
        checklistCountPlural: string;
        tabActive: string;
        tabInactive: string;
        tabAll: string;
    };
    checklistsForm: {
        generalInfoTitle: string;
        nameLabel: string;
        associatedServiceLabel: string;
        genericPlaceholder: string;
        controlItemsTitle: string;
        itemPlaceholderPrefix: string;
        moveUp: string;
        moveDown: string;
        remove: string;
        addItem: string;
        submitCreate: string;
    };
    checklistsCreate: {
        headTitle: string;
        title: string;
        description: string;
    };
    checklistsEdit: {
        editDescription: string;
        editNotice: string;
    };
    checklistRowActions: {
        editTooltip: string;
        deactivateLabel: string;
        reactivateLabel: string;
        deactivateTooltip: string;
        reactivateTooltip: string;
        deactivateTitlePrefix: string;
        reactivateTitlePrefix: string;
        deactivateDescription: string;
        reactivateDescription: string;
    };
    invoicesIndex: {
        headTitle: string;
        title: string;
        description: string;
        addInvoice: string;
        tabAll: string;
        colNumber: string;
        colCustomer: string;
        colIssued: string;
        colDue: string;
        colTotal: string;
        colPaid: string;
        colBalanceDue: string;
        colStatus: string;
        colActions: string;
        noInvoicesYet: string;
        invoiceCountSingular: string;
        invoiceCountPlural: string;
        customerPlaceholder: string;
        allCustomers: string;
        invoiceNumberPlaceholder: string;
    };
    invoicesForm: {
        generalInformation: string;
        customerLabel: string;
        selectCustomerPlaceholder: string;
        dueDateLabel: string;
        currencyLabel: string;
        lineItems: string;
        serviceLabel: string;
        customPlaceholder: string;
        descriptionLabel: string;
        qtyLabel: string;
        unitPriceLabel: string;
        taxPercentLabel: string;
        removeLabel: string;
        addLineItem: string;
        subtotal: string;
        tax: string;
        total: string;
        notesLabel: string;
    };
    invoicesCreate: {
        headTitle: string;
        title: string;
        description: string;
        prefillNotice: string;
        submit: string;
    };
    invoicesEdit: {
        draftInvoiceFallbackTitle: string;
        downloadPdf: string;
        totalsTitle: string;
        totalLabel: string;
        paidLabel: string;
        balanceDueLabel: string;
        dueDateLabel: string;
        issuedNotice: string;
        paymentHistoryTitle: string;
        noPaymentsYet: string;
        colDate: string;
        colAmount: string;
        colMethod: string;
        colReference: string;
        colRecordedBy: string;
        save: string;
    };
    invoiceRowActions: {
        editSr: string;
        viewSr: string;
        editTooltip: string;
        viewTooltip: string;
        deleteSr: string;
        deleteTooltip: string;
        deleteTitle: string;
        deleteDescription: string;
    };
    invoiceTransitionActions: {
        issueLabel: string;
        issueConfirmTitle: string;
        issueConfirmDescription: string;
        sendLabel: string;
        sendConfirmTitle: string;
        sendConfirmDescription: string;
        cancelLabel: string;
        cancelConfirmTitle: string;
        cancelConfirmDescription: string;
    };
    paymentProofStatus: {
        pending: string;
        approved: string;
        declined: string;
    };
    paymentProofsCard: {
        title: string;
        submittedByPrefix: string;
        teamMemberCashSuffix: string;
        unknownSubmitter: string;
        onDatePrefix: string;
        referencePrefix: string;
        declinedPrefix: string;
        validate: string;
        decline: string;
        declineTitle: string;
        declineDescription: string;
        declineReasonPlaceholder: string;
        photoAlt: string;
    };
    recordPaymentDialog: {
        trigger: string;
        title: string;
        remainingBalancePrefix: string;
        amountLabel: string;
        paymentMethodLabel: string;
        paymentDateLabel: string;
        referenceLabel: string;
        noteLabel: string;
        recordButton: string;
    };
    paymentsIndex: {
        headTitle: string;
        title: string;
        description: string;
        customerPlaceholder: string;
        allCustomers: string;
        paymentMethodPlaceholder: string;
        allMethods: string;
        colReference: string;
        colCustomer: string;
        colInvoice: string;
        colDate: string;
        colAmount: string;
        colMethod: string;
        paymentCountSingular: string;
        paymentCountPlural: string;
        noPaymentsYet: string;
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
            questionSuffix: ' ?',
            optional: 'facultatif',
            name: 'Nom',
            showPassword: 'Afficher le mot de passe',
            hidePassword: 'Masquer le mot de passe',
        },
        organization: {
            heading: 'Organisation',
            description: 'Informations générales sur votre organisation',
            viewTeamMembers: "Voir l'équipe",
        },
        organizationChoosePlan: {
            headTitle: 'Choisissez votre forfait',
            trialNoticePrefix: '« ',
            trialNoticeMiddle: " » bénéficie d'un essai gratuit de ",
            trialNoticeSuffix:
                " jours sur le forfait que vous choisissez ci-dessous — aucune carte requise. Vous ne serez facturé pour ce forfait qu'une fois l'essai terminé.",
            noTrialNotice:
                "Vous avez déjà utilisé votre essai gratuit sur une organisation précédente, donc celle-ci n'en bénéficiera pas d'un second. Choisissez un forfait ci-dessous — on vous demandera de le payer sur la page Abonnement avant de pouvoir créer des missions.",
            mostPopular: 'Le plus populaire',
            perMonth: '/ mois',
            teamMembersSuffix: " membres de l'équipe",
            unlimited: 'Illimité',
            jobsPerMonthSuffix: ' missions / mois',
            startTrialPrefix: 'Démarrer mon essai gratuit de ',
            startTrialSuffix: ' jours',
            continueLabel: 'Continuer',
        },
        organizationRoles: {
            owner: 'Propriétaire',
            manager: 'Manager',
            employee: 'Employé',
        },
        organizationStatusBadges: {
            memberActive: 'Actif',
            memberSuspended: 'Suspendu',
            memberRemoved: 'Retiré',
            invitationPending: 'En attente',
            invitationAccepted: 'Acceptée',
            invitationRevoked: 'Révoquée',
            invitationExpired: 'Expirée',
        },
        invitationRowActions: {
            resendInvitation: "Renvoyer l'invitation",
            revokeInvitation: "Révoquer l'invitation",
            revokeTitle: 'Révoquer cette invitation ?',
            revokeDescriptionPrefix: "L'invitation envoyée à ",
            revokeDescriptionSuffix:
                ' ne pourra plus être acceptée. Vous pourrez en envoyer une nouvelle plus tard si besoin.',
            back: 'Retour',
            revokeInvitationButton: "Révoquer l'invitation",
        },
        memberRowActions: {
            ownerPlaceholder: 'Propriétaire',
            deactivate: 'Désactiver',
            reactivate: 'Réactiver',
            deactivateTooltip: "Désactiver ce membre de l'équipe",
            reactivateTooltip: "Réactiver ce membre de l'équipe",
            deactivateTitlePrefix: 'Désactiver ',
            reactivateTitlePrefix: 'Réactiver ',
            titleSuffix: ' ?',
            deactivateDescription:
                "Ce membre de l'équipe perdra immédiatement l'accès à l'organisation jusqu'à sa réactivation.",
            reactivateDescription:
                "Ce membre de l'équipe retrouvera l'accès à l'organisation.",
            back: 'Retour',
        },
        inviteCollaboratorDialog: {
            inviteButton: "Inviter un membre de l'équipe",
            title: "Inviter un membre de l'équipe",
            description:
                "Un véritable e-mail d'invitation est envoyé à cette adresse. Le lien expire automatiquement après quelques jours.",
            emailAddress: 'Adresse e-mail',
            role: 'Rôle',
            cancel: 'Annuler',
            sendInvitation: "Envoyer l'invitation",
        },
        organizationCollaborators: {
            headTitle: 'Équipe',
            membersAndInvitationsForPrefix: 'Membres et invitations pour ',
            membersTitle: 'Membres',
            memberCountSingular: 'membre',
            memberCountPlural: 'membres',
            inThisOrganization: 'dans cette organisation',
            noMembersYet: 'Aucun membre pour le moment.',
            colName: 'Nom',
            colStatus: 'Statut',
            colJobTitle: 'Poste',
            colAddedOn: 'Ajouté le',
            colRoleActions: 'Rôle / Actions',
            pendingInvitationsTitle: 'Invitations en attente',
            invitationCountSingular: 'invitation',
            invitationCountPlural: 'invitations',
            notYetAccepted: 'pas encore acceptée(s)',
            noPendingInvitations: 'Aucune invitation en attente.',
            colEmail: 'E-mail',
            colRole: 'Rôle',
            colExpiresOn: 'Expire le',
            colActions: 'Actions',
            invitationHistoryTitle: 'Historique des invitations',
        },
        organizationCreate: {
            headTitle: 'Créer votre organisation',
            businessName: "Nom de l'entreprise",
            businessNamePlaceholder: 'Sparkle Cleaning Co',
            businessEmail: "E-mail de l'entreprise",
            businessEmailPlaceholder: 'contact@sparkle-cleaning.com',
            phone: 'Téléphone',
            address: 'Adresse',
            country: 'Pays',
            selectACountry: 'Sélectionnez un pays',
            city: 'Ville',
            timeZone: 'Fuseau horaire',
            selectATimeZone: 'Sélectionnez un fuseau horaire',
            timezoneNotice:
                "Toutes les missions de cette organisation s'affichent dans ce fuseau horaire, peu importe où se trouve physiquement chaque membre de l'équipe.",
            timezoneMultiZoneNotice:
                ' Ce pays couvre plusieurs fuseaux horaires — choisissez celui qui correspond à votre ville.',
            currency: 'Devise',
            selectACurrency: 'Sélectionnez une devise',
            currencyNotice:
                "Suggérée selon votre pays — modifiable à tout moment dans les paramètres de votre organisation. Ce n'est jamais la devise de votre abonnement ServiceFlow, qui est toujours facturé en USD via Paddle.",
            postalCode: 'Code postal',
            createMyOrganization: 'Créer mon organisation',
        },
        authLayoutText: {
            'Confirm password': 'Confirmer le mot de passe',
            'This is a secure area of the application. Please confirm your password before continuing.':
                "C'est une zone sécurisée de l'application. Veuillez confirmer votre mot de passe avant de continuer.",
            'Reset password': 'Réinitialiser le mot de passe',
            'Enter your new password below':
                'Saisissez votre nouveau mot de passe ci-dessous',
            'Create your account': 'Créez votre compte',
            'Enter your information to create your account':
                'Saisissez vos informations pour créer votre compte',
            'Forgot password': 'Mot de passe oublié',
            'Enter your email to receive a reset link':
                'Saisissez votre e-mail pour recevoir un lien de réinitialisation',
            'Sign in to your account': 'Connectez-vous à votre compte',
            'Enter your email and password to continue':
                'Saisissez votre e-mail et votre mot de passe pour continuer',
            'Client portal': 'Portail client',
            'Create your account and find your cleaning company':
                'Créez votre compte et retrouvez votre entreprise de nettoyage',
            'Your request': 'Votre demande',
            'Status of your request to join a company':
                'Statut de votre demande pour rejoindre une entreprise',
            'Join an organization': 'Rejoindre une organisation',
            'Accept an invitation to access your organization':
                'Acceptez une invitation pour accéder à votre organisation',
            'Create your organization': 'Créez votre organisation',
            "You'll automatically become the owner of this organization":
                'Vous deviendrez automatiquement le propriétaire de cette organisation',
            'Set up your password to access your client portal account':
                'Définissez votre mot de passe pour accéder à votre compte du portail client',
        },
        organizationEdit: {
            headTitle: 'Organisation',
            statusActive: 'Active',
            statusSuspended: 'Suspendue',
            statusArchived: 'Archivée',
            businessName: "Nom de l'entreprise",
            legalName: 'Raison sociale',
            email: 'E-mail',
            phone: 'Téléphone',
            address: 'Adresse',
            country: 'Pays',
            selectACountry: 'Sélectionnez un pays',
            city: 'Ville',
            timeZone: 'Fuseau horaire',
            timezoneNotice:
                "Toutes les missions de cette organisation s'affichent dans ce fuseau horaire, peu importe où se trouve physiquement chaque membre de l'équipe.",
            timezoneMultiZoneNotice:
                ' Ce pays couvre plusieurs fuseaux horaires — choisissez celui qui correspond à votre ville.',
            currency: 'Devise',
            currencyNotice:
                'Utilisée pour les factures de vos clients. Jamais la devise de votre abonnement ServiceFlow, qui est toujours facturé en USD via Paddle.',
            postalCode: 'Code postal',
            paymentDetailsTitle: 'Coordonnées de paiement pour les clients',
            paymentDetailsDescription:
                'Configurez ceci une fois — ça se remplit automatiquement sur chaque mission et facture. Tout est facultatif.',
            whoGetsPaid: 'Qui est payé',
            optionalDefault: 'défaut facultatif',
            letClientChoose: 'Laisser le client choisir par mission',
            companyOption:
                "L'entreprise (le client voit ces coordonnées de paiement)",
            teamMemberCashOption: "Le membre de l'équipe, en espèces sur place",
            whoGetsPaidHint:
                "Une fois défini, seules les coordonnées de paiement de l'entreprise ci-dessous sont montrées au client — jamais celles d'un employé.",
            mobileMoneyNetwork: 'Réseau Mobile Money',
            mobileMoneyNetworkPlaceholder: 'ex. MTN, Orange, Moov',
            mobileMoneyNumber: 'Numéro Mobile Money',
            mobileMoneyAccountName: 'Nom du compte Mobile Money',
            bankName: 'Nom de la banque',
            bankAccountName: 'Nom du compte bancaire',
            bankAccountNumber: 'Numéro de compte bancaire (IBAN / RIB)',
            cashAccepted: 'Les espèces sont acceptées',
            paymentInstructions: 'Instructions de paiement',
            paymentInstructionsPlaceholder:
                'ex. Veuillez indiquer le numéro de facture comme référence de paiement.',
            save: 'Enregistrer',
            beneficiaryName: 'Nom du bénéficiaire',
            readOnlyNotice:
                'Seul le propriétaire peut modifier ces informations.',
            mobileMoneyAccountsTitle: 'Comptes Mobile Money',
            addMobileMoneyAccount: 'Ajouter un compte Mobile Money',
            removeAccount: 'Retirer',
            bankTransferTitle: 'Virement bancaire',
            paypalTitle: 'PayPal',
            paypalLinkOrEmail: 'E-mail ou lien PayPal',
            paypalPlaceholder: 'vous@exemple.com ou https://paypal.me/...',
            activeToggle: 'Actif',
            noActivePaymentMethodBanner:
                'Complétez vos moyens de réception — vos clients ne peuvent pas encore vous payer.',
            noActivePaymentMethodSummary:
                'Aucun moyen de paiement actif pour le moment.',
        },
        notificationsIndex: {
            description: 'Toutes les alertes, au même endroit',
            markAllAsRead: 'Tout marquer comme lu',
            noNotificationsYet: 'Aucune notification pour le moment.',
        },
        authLogin: {
            headTitle: 'Connexion',
            tooManyAttempts:
                'Trop de tentatives de connexion. Veuillez patienter une minute puis réessayer.',
            genericError: "Une erreur s'est produite. Veuillez réessayer.",
            emailAddress: 'Adresse e-mail',
            emailPlaceholder: 'vous@exemple.com',
            password: 'Mot de passe',
            forgotPassword: 'Mot de passe oublié ?',
            passwordPlaceholder: 'Mot de passe',
            rememberMe: 'Se souvenir de moi',
            signIn: 'Se connecter',
            noAccountPrefix: "Vous n'avez pas de compte ? ",
            createAnAccount: 'Créer un compte',
        },
        authRegister: {
            headTitle: 'Créer un compte',
            fullName: 'Nom complet',
            fullNamePlaceholder: 'Votre nom complet',
            emailAddress: 'Adresse e-mail',
            emailPlaceholder: 'vous@exemple.com',
            password: 'Mot de passe',
            passwordPlaceholder: 'Mot de passe',
            confirmPassword: 'Confirmer le mot de passe',
            confirmPasswordPlaceholder: 'Confirmer le mot de passe',
            createMyAccount: 'Créer mon compte',
            alreadyHaveAccountPrefix: 'Vous avez déjà un compte ? ',
            signIn: 'Se connecter',
        },
        authForgotPassword: {
            headTitle: 'Mot de passe oublié',
            emailAddress: 'Adresse e-mail',
            emailPlaceholder: 'vous@exemple.com',
            sendResetLink: 'Envoyer le lien de réinitialisation',
            orReturnTo: 'Ou retournez à la',
            signIn: 'connexion',
        },
        authResetPassword: {
            headTitle: 'Réinitialiser le mot de passe',
            description: 'Saisissez votre nouveau mot de passe ci-dessous',
            emailAddress: 'Adresse e-mail',
            newPassword: 'Nouveau mot de passe',
            passwordPlaceholder: 'Mot de passe',
            confirmPassword: 'Confirmer le mot de passe',
            confirmPasswordPlaceholder: 'Confirmer le mot de passe',
            resetPassword: 'Réinitialiser le mot de passe',
        },
        authConfirmPassword: {
            headTitle: 'Confirmer le mot de passe',
            passkeyLabel: "Confirmer avec une clé d'accès",
            passkeyLoadingLabel: 'Confirmation...',
            orSeparator: 'Ou confirmez avec votre mot de passe',
            password: 'Mot de passe',
            passwordPlaceholder: 'Mot de passe',
            confirmPassword: 'Confirmer le mot de passe',
        },
        authTwoFactorChallenge: {
            headTitle: 'Authentification à deux facteurs',
            recoveryCodeTitle: 'Code de récupération',
            recoveryCodeDescription:
                "Veuillez confirmer l'accès à votre compte en saisissant l'un de vos codes de récupération d'urgence.",
            useAuthCodeToggle: "utiliser un code d'authentification",
            authCodeTitle: "Code d'authentification",
            authCodeDescription:
                "Saisissez le code d'authentification fourni par votre application d'authentification.",
            useRecoveryCodeToggle: 'utiliser un code de récupération',
            recoveryCodePlaceholder: 'Saisissez le code de récupération',
            continueButton: 'Continuer',
            orYouCanPrefix: 'ou vous pouvez ',
        },
        clientGuestLanding: {
            headTitle: 'Portail client',
            accountStepIntro:
                'Créez votre compte client pour demander des services à toute entreprise de nettoyage sur ServiceFlow.',
            fullName: 'Nom complet',
            fullNamePlaceholder: 'Votre nom complet',
            emailAddress: 'Adresse e-mail',
            emailPlaceholder: 'vous@exemple.com',
            password: 'Mot de passe',
            passwordPlaceholder: 'Mot de passe',
            confirmPassword: 'Confirmer le mot de passe',
            confirmPasswordPlaceholder: 'Confirmer le mot de passe',
            continueButton: 'Continuer',
            alreadyHaveAccountPrefix: 'Vous avez déjà un compte ? ',
            logIn: 'Se connecter',
            companyStepIntro:
                "Choisissez l'entreprise de nettoyage avec laquelle vous souhaitez travailler. Elle devra accepter votre demande avant que vous puissiez commander un service.",
            searchPlaceholder: 'Rechercher par nom ou ville',
            noCompaniesFound: 'Aucune entreprise trouvée.',
            sendRequest: 'Envoyer la demande',
        },
        clientAcceptInvitation: {
            invalidHeadTitle: 'Invitation invalide',
            setupHeadTitle: "Configurer l'accès à votre portail client",
            invalidTitle: "Ce lien d'invitation n'est plus valide",
            invalidDescription:
                "Il a peut-être déjà été utilisé ou a expiré. Demandez à l'entreprise qui vous a invité de renvoyer l'invitation depuis votre fiche client.",
            backToSignIn: 'Retour à la connexion client',
            welcomePrefix: 'Bienvenue, ',
            welcomeSuffix:
                '. Choisissez un mot de passe pour terminer la configuration de votre compte.',
            password: 'Mot de passe',
            passwordPlaceholder: 'Au moins 8 caractères',
            confirmPassword: 'Confirmer le mot de passe',
            confirmPasswordPlaceholder: 'Répétez votre mot de passe',
            activateButton: 'Activer mon compte',
        },
        clientJoinRequestStatus: {
            headTitle: 'Votre demande',
            declinedTitleSuffix: ' a refusé votre demande',
            declinedDescription:
                'Contactez-les directement pour plus de détails, ou déconnectez-vous pour envoyer une demande à une autre entreprise.',
            waitingTitle: "En attente d'acceptation",
            waitingDescriptionJoinPrefix: 'Votre demande pour rejoindre ',
            waitingDescriptionSentSuffix: ' a été envoyée',
            onDatePrefix: ' le ',
            waitingDescriptionTail:
                "Vous serez notifié dès qu'ils répondront — vous ne pouvez pas demander de services avant cela.",
            browseOtherCompanies: "Parcourir d'autres entreprises",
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
            bankTransfer: 'Virement bancaire',
            paypal: 'PayPal',
            cashAccepted: 'Les espèces sont acceptées.',
            contactToArrange: 'Contactez-nous pour organiser le paiement.',
            copyButton: 'Copier',
            copiedFeedback: 'Copié !',
            notConfiguredYet:
                "L'entreprise n'a pas encore renseigné ses coordonnées de paiement.",
        },
        paymentOneTap: {
            cash: 'Espèces',
            mobileMoney: 'Mobile Money',
            bankTransfer: 'Virement bancaire',
            cheque: 'Chèque',
            card: 'Carte',
            paypal: 'PayPal',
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
        ownerAppointments: {
            myJobsTitle: 'Mes missions',
            jobsTitle: 'Missions',
            jobsDescription: 'Calendrier des missions de votre organisation',
            calendar: 'Calendrier',
            addAJob: 'Ajouter une mission',
            pendingRequestsNotice:
                'demande(s) de mission en attente des clients',
            review: 'Examiner →',
            awaitingValidationNotice:
                'mission(s) en attente de votre validation',
            tabAll: 'Toutes',
            tabNoShows: 'Absences',
            customer: 'Client',
            service: 'Service',
            teamMember: "Membre de l'équipe",
            allCustomers: 'Tous les clients',
            allServices: 'Tous les services',
            allTeamMembers: "Tous les membres de l'équipe",
            colDate: 'Date',
            colTime: 'Heure',
            colCustomer: 'Client',
            colService: 'Service',
            colTeamMember: 'Équipe',
            colDuration: 'Durée',
            colStatus: 'Statut',
            colActions: 'Actions',
            jobsCount: 'mission(s)',
            noJobsForYou:
                'Aucune mission pour vous en ce moment. Profitez-en pour souffler.',
            noJobsYet: 'Aucune mission pour le moment.',
            noTeamMemberAssigned: 'Aucun membre assigné',
            openJob: 'Ouvrir la mission',
        },
        transitionActions: {
            confirm: 'Confirmer',
            confirmTitle: 'Confirmer cette mission ?',
            confirmDescription:
                "Le client et le membre de l'équipe sont informés que la mission est confirmée.",
            noShow: 'Absence',
            noShowTitle: 'Marquer cette mission comme une absence ?',
            noShowDescription:
                "Le client ne s'est pas présenté. Ce statut est définitif.",
            start: 'Démarrer',
            complete: 'Terminer',
            completeTitle: 'Marquer cette mission comme terminée ?',
            completeDescription:
                "Un patron ou un manager l'examinera et la validera avant que le client ne soit informé que le service est terminé.",
            notes: 'Notes',
            optional: '(facultatif)',
            validate: 'Valider',
            validateTitle: 'Valider cette mission ?',
            validateDescription:
                'Le client sera notifié tout de suite que son service est terminé, avec les photos avant/après. Ce statut est définitif.',
            sendBackForCorrection: 'Renvoyer pour correction',
            correctionTitle: 'Renvoyer pour correction',
            correctionDescription:
                "La mission repasse en « En cours » pour le membre assigné. Le client n'en est jamais informé — il n'entend parler de nous qu'une fois la mission validée.",
            reason: 'Motif',
            reasonOptional: 'Motif (facultatif)',
            reschedule: 'Reporter',
            rescheduleTitle: 'Reporter la mission',
            rescheduleDescription:
                'La mission actuelle sera annulée et remplacée par une nouvelle, avec les mêmes affectations.',
            newDateTime: 'Nouvelle date et heure',
            cancel: 'Annuler',
            cancelTitle: 'Annuler cette mission ?',
            cancelDescription: 'Ce statut est définitif.',
            cancelJob: 'Annuler la mission',
            back: 'Retour',
            sendBack: 'Renvoyer',
        },
        appointmentForm: {
            addJobTitle: 'Ajouter une mission',
            addJobDescription: 'Planifier une mission pour un client',
            customerAndService: 'Client et service',
            linkedContract: 'Contrat lié',
            optional: '(facultatif)',
            noContractOneOff: 'Aucun contrat — mission ponctuelle',
            customer: 'Client',
            selectCustomer: 'Sélectionner un client',
            service: 'Service',
            selectActiveService: 'Sélectionner un service actif',
            noDefaultPrice: 'Aucun prix par défaut — ',
            minSuffix: 'min',
            title: 'Titre',
            scheduling: 'Planification',
            startDateTime: 'Date et heure de début',
            estimatedEndTime: 'Heure de fin estimée',
            selectServiceAndDate:
                'Sélectionnez un service et une date de début.',
            teamMember: "Membre de l'équipe",
            notAssignedYet: 'Pas encore assigné',
            oneTeamMemberHint:
                "Un seul membre d'équipe par mission pour le moment — les conflits de disponibilité sont vérifiés par le serveur à l'enregistrement.",
            address: 'Adresse',
            whereJobTakesPlace: 'Où la mission a lieu',
            additionalInfo: 'Informations complémentaires',
            notes: 'Notes',
            createJob: 'Créer la mission',
            cancel: 'Annuler',
        },
        clientMessagesCard: {
            title: 'Messages avec le client',
            noMessagesYet: 'Aucun message pour le moment.',
            replyPlaceholder: 'Répondre au client...',
            send: 'Envoyer',
        },
        internalMessagesCard: {
            title: "Notes de l'équipe",
            visibilityNote:
                "Visible uniquement par l'équipe (patron, manager, membre assigné) — jamais montré au client.",
            noNotesYet: 'Aucune note interne pour le moment.',
            leaveNotePlaceholder: "Laisser une note pour l'équipe...",
            send: 'Envoyer',
        },
        priceAdjustment: {
            title: 'Ajustement de prix sur place',
            statusPending: 'En attente',
            statusApproved: 'Approuvé',
            statusDeclined: 'Refusé',
            explainer:
                "Si le travail réel diffère de la demande, vous pouvez proposer un nouveau prix avant de commencer. La mission ne peut pas démarrer tant que tout le monde n'est pas d'accord.",
            proposedPrice: 'Prix proposé',
            proposedBy: 'Proposé par',
            reason: 'Motif',
            declineReason: 'Motif du refus',
            proposeDifferentPrice: 'Proposer un prix différent',
            approve: 'Approuver',
            decline: 'Refuser',
            proposeTitle: 'Proposer un nouveau prix',
            proposeDescription:
                "Envoyé au patron/manager pour examen — la mission ne peut pas démarrer tant qu'il n'est pas approuvé ou refusé.",
            newPrice: 'Nouveau prix',
            back: 'Retour',
            sendForReview: 'Envoyer pour examen',
            approveTitle: "Approuver l'ajustement de prix ?",
            approveDescriptionPrefix: 'Laissez vide pour approuver exactement',
            approveDescriptionSuffix:
                ', ou saisissez votre propre montant corrigé.',
            correctedPriceOptional: 'Prix corrigé (facultatif)',
            declineTitle: "Refuser l'ajustement de prix ?",
            declineDescription:
                "Le prix d'origine reste inchangé. Le membre de l'équipe est notifié.",
        },
        appointmentAssignments: {
            noneAssignedYet: 'Aucun membre assigné pour le moment.',
            remove: 'Retirer',
            assignTeamMember: "Assigner un membre de l'équipe",
            assign: 'Assigner',
        },
        cameraCaptureDialog: {
            cameraNotAccessible:
                "La caméra n'est pas accessible sur cet appareil ou ce navigateur (connexion non sécurisée, ou aucune caméra détectée). La sélection de photos depuis la galerie n'est pas proposée à la place — réessayez avec la caméra depuis un autre appareil ou navigateur.",
            cameraAccessDenied:
                "L'accès à la caméra a été refusé ou a échoué. Autorisez l'accès à la caméra pour ce site dans les paramètres de votre navigateur, puis réessayez — la galerie n'est pas proposée à la place.",
            retake: 'Reprendre',
            usePhoto: 'Utiliser cette photo',
            capture: 'Capturer',
            done: 'Terminé',
        },
        appointmentPhotos: {
            delete: 'Supprimer',
            noPhotoYet: 'Aucune photo pour le moment.',
            takeAPhoto: 'Prendre une photo',
            takeAnotherPhoto: 'Prendre une autre photo',
            beforeLabel: 'Avant',
            afterLabel: 'Après',
            safetyNotice:
                "Photographiez uniquement la pièce nettoyée. Ne photographiez jamais de chambres, de personnes ou d'effets personnels.",
            doneStartJob: 'Terminé — démarrer la mission',
            doneFinishJob: 'Terminé — finir la mission',
            otherPhotos: 'Autres photos',
            deleteThisPhoto: 'Supprimer cette photo ?',
            actionIsPermanent: 'Cette action est définitive.',
            photoCountSingular: 'photo',
            photoCountPlural: 'photos',
        },
        appointmentCalendar: {
            headTitle: 'Calendrier des missions',
            title: 'Calendrier',
            description: 'Vue planning des missions de votre organisation',
            list: 'Liste',
            addJob: 'Ajouter une mission',
            add: 'Ajouter',
            today: "Aujourd'hui",
            viewDay: 'Jour',
            viewWeek: 'Semaine',
            viewMonth: 'Mois',
            weekdayMon: 'Lun',
            weekdayTue: 'Mar',
            weekdayWed: 'Mer',
            weekdayThu: 'Jeu',
            weekdayFri: 'Ven',
            weekdaySat: 'Sam',
            weekdaySun: 'Dim',
            teamMemberPlaceholder: "Membre de l'équipe",
            allTeamMembers: "Tous les membres de l'équipe",
            statusPlaceholder: 'Statut',
            allStatuses: 'Tous les statuts',
            more: 'de plus',
            noJobsThisMonth: 'Aucune mission ce mois-ci.',
            nothingScheduled: 'Rien de prévu',
            noJobsOnThisDay: 'Aucune mission ce jour-là.',
        },
        reportCreate: {
            correctReportHeadTitle: 'Corriger le rapport',
            submitReportHeadTitle: 'Soumettre un rapport',
            correctTheReport: 'Corriger le rapport',
            submitAJobReport: 'Soumettre un rapport de mission',
            correctionNotice:
                "Cet envoi crée un nouveau rapport distinct, lié au rapport corrigé. Le rapport d'origine reste inchangé et consultable.",
            checklist: 'Checklist',
            noChecklistPlaceholder:
                'Aucune checklist — notes et photos uniquement',
            compliant: 'Conforme',
            commentOptional: 'Commentaire (facultatif)',
            notesPlaceholder:
                "Observations, notes pour le client ou l'équipe...",
            photosAutoAttachedNotice:
                'Les photos déjà prises pendant la mission sont automatiquement jointes au rapport lors de son envoi.',
            submitCorrection: 'Soumettre la correction',
            submitReport: 'Soumettre le rapport',
        },
        appointmentDetail: {
            createInvoice: 'Créer une facture',
            cancellationReason: "Motif d'annulation :",
            rescheduledTo: 'Reportée vers',
            aNewJob: 'une nouvelle mission',
            customer: 'Client',
            name: 'Nom',
            phone: 'Téléphone',
            address: 'Adresse',
            generalInformation: 'Informations générales',
            title: 'Titre',
            notes: 'Notes',
            optional: '(facultatif)',
            whereJobTakesPlace: 'Où la mission a lieu',
            scheduledStart: 'Début prévu',
            scheduledEnd: 'Fin prévue',
            actualStart: 'Début réel',
            actualEnd: 'Fin réelle',
            elapsedTime: 'Temps écoulé',
            actualDuration: 'Durée réelle',
            price: 'Prix',
            taxRate: 'Taux de TVA',
            save: 'Enregistrer',
            cancel: 'Annuler',
            assignedTeamMembers: "Membres de l'équipe assignés",
            photos: 'Photos',
            jobReports: 'Rapports de mission',
            submitAReport: 'Soumettre un rapport',
            noReportYet: 'Aucun rapport soumis pour le moment.',
            reportOnlyAfterCompleted:
                "Le rapport ne peut être soumis qu'une fois la mission terminée.",
            correction: 'Correction',
            initialReport: 'Rapport initial',
            correct: 'Corriger',
            photosAttached: 'photo(s) jointe(s)',
            history: 'Historique',
            noChangesRecorded: 'Aucun changement enregistré.',
        },
        ownerRequests: {
            title: 'Demandes de mission',
            description:
                'Demandes envoyées par les clients depuis le portail client',
            statusPending: 'En attente',
            statusAwaitingPriceAcceptance: 'Offre envoyée',
            statusApproved: 'Approuvée',
            statusDeclined: 'Refusée',
            cashToTeamMember: "Espèces au membre de l'équipe",
            payCompanyDirectly: "Payer l'entreprise directement",
            notSpecified: 'Non précisé',
            noPendingRequests: 'Aucune demande en attente.',
            preferred: 'Préféré :',
            preferredAsap: 'Préféré : dès que possible',
            customerProposed: 'Proposé par le client :',
            payment: 'Paiement :',
            requestAttachment: 'Pièce jointe de la demande',
            offerAPrice: 'Proposer un prix',
            decline: 'Refuser',
            asSoonAsPossible: 'Dès que possible',
            offered: 'Proposé :',
            editPrice: 'Modifier le prix',
            editPriceOfferTitle: "Modifier l'offre de prix",
            sendPriceOfferTitle: 'Envoyer une offre de prix',
            editOfferDescription:
                "Ceci remplace l'offre actuellement en attente de réponse du client — il sera notifié du nouveau prix. Le prix n'est jamais définitif tant qu'il ne l'a pas accepté.",
            sendOfferDescription:
                "Le client doit accepter avant qu'un membre de l'équipe ne soit envoyé. Vous pouvez encore changer le prix tant qu'il n'a pas accepté.",
            finalPrice: 'Prix final',
            dateAndTime: 'Date et heure',
            teamMember: "Membre de l'équipe",
            selectTeamMember: "Sélectionner un membre de l'équipe",
            back: 'Retour',
            sendUpdatedOffer: "Envoyer l'offre mise à jour",
            sendOffer: "Envoyer l'offre",
            declineRequestTitle: 'Refuser cette demande ?',
            customerWillBeNotified: 'Le client sera notifié.',
            reasonOptional: 'Motif (facultatif)',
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
            planLabelPrefix: 'Forfait',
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
        breadcrumbLabels: {
            Add: 'Ajouter',
            Appearance: 'Apparence',
            Billing: 'Abonnement',
            Calendar: 'Calendrier',
            Chat: 'Discussion',
            Checklists: 'Checklists',
            Contracts: 'Contrats',
            Customers: 'Clients',
            Dashboard: 'Tableau de bord',
            Detail: 'Détail',
            Edit: 'Modifier',
            'Email test': "Test d'e-mail",
            Invoices: 'Factures',
            'Job requests': 'Demandes de mission',
            Jobs: 'Missions',
            Organization: 'Organisation',
            Payments: 'Paiements',
            Profile: 'Profil',
            Report: 'Rapport',
            Security: 'Sécurité',
            Services: 'Services',
            'Team members': 'Équipe',
        },
        settingsLayout: {
            heading: 'Paramètres',
            description: 'Gérez votre profil et vos paramètres de compte',
        },
        settingsAppearance: {
            srOnlyTitle: "Paramètres d'apparence",
            title: 'Apparence',
            description: "Choisissez le thème de l'interface",
        },
        settingsMailTest: {
            title: "Test d'e-mail",
            description:
                "Envoyez un e-mail de test réel pour confirmer que l'envoi fonctionne bien",
            activeMailer: 'Service de messagerie actif :',
            from: 'De :',
            logMailerWarningPrefix: 'Le service de messagerie ',
            logMailerWarningMiddle:
                " se contente d'écrire les e-mails dans le journal du serveur — rien n'est jamais réellement envoyé. Définissez ",
            logMailerWarningMiddle2: ' dans votre ',
            logMailerWarningSuffix:
                ' de production avec un vrai fournisseur (Brevo, Resend, Gmail...) avant de compter sur les réinitialisations de mot de passe, invitations, confirmations de mission ou e-mails de facture pour atteindre qui que ce soit.',
            sendTestEmailTo: "Envoyer l'e-mail de test à",
            sendTestEmail: "Envoyer l'e-mail de test",
            successNote:
                "Un résultat réussi ici signifie seulement que le service de messagerie a accepté le message pour envoi — vérifiez toujours la boîte de réception de destination (et son dossier spam) pour confirmer qu'il est bien arrivé.",
        },
        settingsProfile: {
            title: 'Profil',
            description: 'Mettez à jour votre nom et votre adresse e-mail',
            emailAddress: 'Adresse e-mail',
            fullNamePlaceholder: 'Nom complet',
            emailAddressPlaceholder: 'Adresse e-mail',
            save: 'Enregistrer',
        },
        deleteUser: {
            title: 'Supprimer le compte',
            description: 'Supprimez votre compte et toutes ses ressources',
            warning: 'Attention',
            warningDescription:
                'Veuillez procéder avec prudence, cette action est irréversible.',
            deleteAccount: 'Supprimer le compte',
            confirmTitle: 'Êtes-vous sûr de vouloir supprimer votre compte ?',
            confirmDescription:
                'Une fois votre compte supprimé, toutes ses ressources et données seront définitivement effacées. Veuillez saisir votre mot de passe pour confirmer que vous souhaitez supprimer définitivement votre compte.',
            password: 'Mot de passe',
            cancel: 'Annuler',
        },
        settingsSecurity: {
            title: 'Sécurité',
            updatePasswordTitle: 'Mettre à jour le mot de passe',
            updatePasswordDescription:
                'Utilisez un mot de passe long et aléatoire pour garder votre compte sécurisé',
            currentPassword: 'Mot de passe actuel',
            newPassword: 'Nouveau mot de passe',
            confirmPassword: 'Confirmer le mot de passe',
            save: 'Enregistrer',
        },
        twoFactorAuth: {
            title: 'Authentification à deux facteurs',
            description:
                "Gérez vos paramètres d'authentification à deux facteurs",
            enabledInfo:
                'Vous serez invité à saisir un code sécurisé et aléatoire lors de la connexion, que vous pouvez récupérer depuis votre application TOTP sur votre téléphone.',
            disable2fa: 'Désactiver la 2FA',
            disabledInfo:
                "Lorsque vous activez l'authentification à deux facteurs, vous serez invité à saisir un code sécurisé lors de la connexion. Ce code peut être récupéré depuis une application TOTP sur votre téléphone.",
            continueSetup: 'Continuer la configuration',
            enable2fa: 'Activer la 2FA',
        },
        twoFactorRecoveryCodes: {
            title: 'Codes de récupération 2FA',
            description:
                "Les codes de récupération vous permettent de retrouver l'accès si vous perdez votre appareil 2FA. Conservez-les dans un gestionnaire de mots de passe sécurisé.",
            hideCodes: 'Masquer les codes de récupération',
            viewCodes: 'Voir les codes de récupération',
            regenerateCodes: 'Régénérer les codes',
            loadingLabel: 'Chargement des codes de récupération',
            recoveryCodesLabel: 'Codes de récupération',
            regenerateWarningPrefix:
                "Chaque code de récupération ne peut être utilisé qu'une seule fois pour accéder à votre compte et sera supprimé après usage. Si vous en avez besoin de plus, cliquez sur ",
            regenerateWarningBold: 'Régénérer les codes',
            regenerateWarningSuffix: ' ci-dessus.',
        },
        twoFactorSetupModal: {
            enabledTitle: 'Authentification à deux facteurs activée',
            enabledDescription:
                "L'authentification à deux facteurs est maintenant activée. Scannez le code QR ou saisissez la clé de configuration dans votre application d'authentification.",
            close: 'Fermer',
            verifyTitle: "Vérifier le code d'authentification",
            verifyDescription:
                "Saisissez le code à 6 chiffres de votre application d'authentification",
            continueLabel: 'Continuer',
            enableTitle: "Activer l'authentification à deux facteurs",
            enableDescription:
                "Pour terminer l'activation de l'authentification à deux facteurs, scannez le code QR ou saisissez la clé de configuration dans votre application d'authentification",
            orEnterManually: 'ou, saisissez le code manuellement',
            back: 'Retour',
            confirm: 'Confirmer',
        },
        alertError: {
            defaultTitle: "Une erreur s'est produite.",
        },
        managePasskeys: {
            title: "Clés d'accès",
            description:
                "Gérez vos clés d'accès pour une connexion sans mot de passe",
            noPasskeysYet: "Aucune clé d'accès pour le moment",
            addPasskeyHint:
                "Ajoutez une clé d'accès pour vous connecter sans mot de passe",
        },
        passkeyItem: {
            remove: 'Supprimer',
            removePasskeyTitle: "Supprimer la clé d'accès",
            removePasskeyConfirmPrefix:
                "Êtes-vous sûr de vouloir supprimer la clé d'accès « ",
            removePasskeyConfirmSuffix:
                " » ? Vous ne pourrez plus l'utiliser pour vous connecter.",
            cancel: 'Annuler',
            removing: 'Suppression…',
            removePasskey: "Supprimer la clé d'accès",
            addedPrefix: 'Ajoutée ',
            lastUsedPrefix: 'Dernière utilisation ',
        },
        passkeyRegister: {
            notSupported:
                "Les clés d'accès ne sont pas prises en charge par ce navigateur.",
            addPasskey: "Ajouter une clé d'accès",
            passkeyName: "Nom de la clé d'accès",
            passkeyNamePlaceholder: 'ex. MacBook Pro, iPhone',
            nameHint: 'Un nom vous aide à identifier cette clé plus tard.',
            registering: 'Enregistrement…',
            registerPasskey: "Enregistrer la clé d'accès",
            cancel: 'Annuler',
        },
        passkeyVerify: {
            signInWithPasskey: "Se connecter avec une clé d'accès",
            authenticating: 'Authentification…',
            orContinueWithEmail: 'Ou continuer avec un e-mail',
        },
        customerStatus: {
            active: 'Actif',
            archived: 'Archivé',
        },
        customerPortalStatus: {
            notInvited: 'Non invité',
            invited: 'Invitation envoyée',
            active: 'Compte actif',
        },
        activeInactiveStatus: {
            active: 'Actif',
            inactive: 'Inactif',
        },
        customersIndex: {
            headTitle: 'Clients',
            title: 'Clients',
            description: 'Les clients de votre organisation',
            addCustomer: 'Ajouter un client',
            joinRequestWaitingSingular: 'demande de client en attente',
            joinRequestWaitingPlural: 'demandes de client en attente',
            accept: 'Accepter',
            decline: 'Refuser',
            searchPlaceholder: 'Nom, email, téléphone, numéro...',
            colCustomer: 'Client',
            colNo: 'N°',
            colPhone: 'Téléphone',
            colEmail: 'Email',
            colCreatedOn: 'Créé le',
            noCustomerMatch: 'Aucun client ne correspond à votre recherche.',
            noCustomersYet: 'Aucun client pour le moment.',
            customerCountSingular: 'client',
            customerCountPlural: 'clients',
            tabActive: 'Actifs',
            tabArchived: 'Archivés',
            tabAll: 'Tous',
        },
        customersForm: {
            nameLabel: 'Nom',
            emailLabel: 'Email',
            emailInviteNotice:
                'Si renseigné, le client reçoit automatiquement une invitation par email pour créer son propre compte sur le portail client.',
            phoneLabel: 'Téléphone',
            addressLabel: 'Adresse',
            notesLabel: 'Notes internes',
            photoConsentLabel:
                "J'autorise la prise de photos avant/après des zones nettoyées, pour vérifier le travail effectué.",
            duplicateWarningTitle: 'Client potentiellement en double',
            duplicateWarningBodyCreate:
                'Un client existant partage le même email ou le même numéro de téléphone :',
            duplicateWarningBodyEdit:
                'Un autre client existant partage le même email ou le même numéro de téléphone :',
            createAnyway: 'Créer quand même',
            saveAnyway: 'Enregistrer quand même',
        },
        customersCreate: {
            headTitle: 'Ajouter un client',
            title: 'Ajouter un client',
            description: "Enregistrer les informations d'un nouveau client",
            submit: 'Créer le client',
        },
        customersEdit: {
            editHeadTitlePrefix: 'Modifier ',
            customerNumberPrefix: 'Client ',
            portalAccessLabel: 'Accès au portail client',
            portalActiveNotice:
                'Ce client peut se connecter sur /login avec son email pour suivre ses missions, contrats et factures.',
            portalInvitedNotice:
                'Un email d’invitation a été envoyé. Le client peut l’utiliser pour définir son mot de passe et se connecter.',
            portalNotInvitedWithEmail:
                "Aucune invitation n'a encore été envoyée.",
            portalNotInvitedNoEmail:
                'Ajoutez une adresse email pour inviter ce client au portail client.',
            resendInvitation: "Renvoyer l'invitation",
            sendInvitation: "Envoyer l'invitation",
        },
        customerRowActions: {
            editTooltip: 'Modifier ce client',
            archiveLabel: 'Archiver',
            restoreLabel: 'Restaurer',
            archiveTooltip: 'Archiver ce client',
            restoreTooltip: 'Restaurer ce client',
            archiveTitlePrefix: 'Archiver ',
            restoreTitlePrefix: 'Restaurer ',
            archiveDescription:
                'Ce client sera déplacé vers les clients archivés. Vous pouvez le restaurer à tout moment — aucune donnée n’est perdue.',
            restoreDescription:
                'Ce client redeviendra actif et visible dans la liste principale.',
        },
        servicesIndex: {
            headTitle: 'Services',
            title: 'Services',
            description: 'Le catalogue de services de votre organisation',
            addService: 'Ajouter un service',
            searchPlaceholder: 'Nom du service...',
            colName: 'Nom',
            colDuration: 'Durée',
            colPrice: 'Prix',
            colTax: 'Taxe',
            notSet: 'Non défini',
            minutesSuffix: 'min',
            noServiceMatch: 'Aucun service ne correspond à votre recherche.',
            noServicesYet: 'Aucun service pour le moment.',
            serviceCountSingular: 'service',
            serviceCountPlural: 'services',
            tabActive: 'Actifs',
            tabInactive: 'Inactifs',
            tabAll: 'Tous',
        },
        servicesForm: {
            nameLabel: 'Nom',
            descriptionLabel: 'Description',
            iconLabel: 'Icône',
            referencePriceLabel: 'Prix de référence',
            referencePricePlaceholder: 'À définir plus tard, selon la demande',
            currencyLabel: 'Devise',
            priceNeverShownNotice:
                "Jamais affiché aux clients. L'équipe fixe le prix réel et final à chaque demande.",
            taxRateLabel: 'Taux de taxe (%)',
            estimatedDurationLabel: 'Durée estimée (minutes)',
            whoCanSeeTitle: 'Qui peut voir ce service ?',
            allCustomersLabel: 'Tous les clients',
            allCustomersDescription:
                'Tous les clients peuvent voir et demander ce service.',
            specificCustomersLabel: 'Clients spécifiques',
            specificCustomersDescription:
                'Seuls les clients que vous choisissez ci-dessous peuvent voir ce service.',
            customersLabel: 'Clients',
            noCustomersYet:
                "Aucun client pour le moment — ajoutez-en un d'abord.",
        },
        servicesCreate: {
            headTitle: 'Ajouter un service',
            title: 'Ajouter un service',
            description: 'Ajouter un service à votre catalogue',
            quickAddTitle: 'Ajout rapide',
            quickAddNotice:
                'Touchez un service de nettoyage/lavage courant pour préremplir le formulaire ci-dessous — rien n’est enregistré avant la validation.',
            activeAsCreatedLabel: 'Actif dès sa création',
            submit: 'Créer le service',
        },
        servicesEdit: {
            editDescription: 'Modifier ce service',
            statusManagedNotice:
                'Le statut actif/inactif se gère depuis la liste des services. Modifier ces informations n’affecte jamais les contrats déjà créés avec ce service.',
        },
        serviceRowActions: {
            editTooltip: 'Modifier ce service',
            deactivateLabel: 'Désactiver',
            reactivateLabel: 'Réactiver',
            deactivateTooltip: 'Désactiver ce service',
            reactivateTooltip: 'Réactiver ce service',
            deactivateTitlePrefix: 'Désactiver ',
            reactivateTitlePrefix: 'Réactiver ',
            deactivateDescription:
                "Ce service n'apparaîtra plus dans les nouvelles réservations et ne pourra plus être assigné à un nouveau contrat. Les contrats existants qui l'utilisent ne sont pas affectés.",
            reactivateDescription:
                'Ce service redeviendra sélectionnable pour un nouveau contrat.',
        },
        contractFrequency: {
            once: 'Une fois',
            daily: 'Quotidien',
            weekly: 'Hebdomadaire',
            monthly: 'Mensuel',
        },
        contractsIndex: {
            headTitle: 'Contrats',
            title: 'Contrats',
            description: 'Les contrats et récurrences de votre organisation',
            addContract: 'Ajouter un contrat',
            colCustomer: 'Client',
            colService: 'Service',
            colTitle: 'Titre',
            colPrice: 'Prix',
            colFrequency: 'Fréquence',
            colStart: 'Début',
            colEnd: 'Fin',
            noContractsYet: 'Aucun contrat pour le moment.',
            contractCountSingular: 'contrat',
            contractCountPlural: 'contrats',
            tabAll: 'Tous',
            tabActive: 'Actifs',
            tabPaused: 'En pause',
            tabEnded: 'Terminés',
            tabCancelled: 'Annulés',
            customerPlaceholder: 'Client',
            allCustomers: 'Tous les clients',
            servicePlaceholder: 'Service',
            allServices: 'Tous les services',
            frequencyPlaceholder: 'Fréquence',
            allFrequencies: 'Toutes les fréquences',
            editTooltip: 'Modifier ce contrat',
        },
        contractsForm: {
            customerAndServiceTitle: 'Client et service',
            customerLabel: 'Client',
            selectCustomerPlaceholder: 'Sélectionner un client',
            serviceLabel: 'Service',
            selectServicePlaceholder: 'Sélectionner un service actif',
            titleLabel: 'Titre',
            pricingTitle: 'Tarification du contrat',
            priceLabel: 'Prix',
            taxRateLabel: 'Taux de taxe (%)',
            currencyLabel: 'Devise',
            pricingHintCreate:
                'Préremplis à partir du service sélectionné — librement modifiables. Une fois le contrat créé, ces valeurs ne sont plus jamais recalculées depuis le catalogue. Si vous changez la devise, le prix n’est jamais converti automatiquement.',
            recurrenceTitle: 'Récurrence',
            frequencyLabel: 'Fréquence',
            jobDateLabel: 'Date de la mission',
            intervalLabel: 'Intervalle',
            intervalUnitDays: 'jours',
            intervalUnitWeeks: 'semaines',
            intervalUnitMonths: 'mois',
            daysOfWeekLabel: 'Jours de la semaine',
            weekdayMon: 'Lun',
            weekdayTue: 'Mar',
            weekdayWed: 'Mer',
            weekdayThu: 'Jeu',
            weekdayFri: 'Ven',
            weekdaySat: 'Sam',
            weekdaySun: 'Dim',
            dayOfMonthLabel: 'Jour du mois',
            dayOfMonthHint:
                "Si le mois n'a pas ce jour, la mission sera générée le dernier jour disponible du mois.",
            startTimeLabel: 'Heure de début',
            ruleStartDateLabel: 'Date de début de la règle',
            ruleEndDateLabel: 'Date de fin de la règle',
            datesAndNotesTitle: 'Dates du contrat et notes',
            contractStartDateLabel: 'Date de début du contrat',
            endDateLabel: 'Date de fin',
            notesLabel: 'Notes',
            submitCreate: 'Créer le contrat',
        },
        contractsCreate: {
            headTitle: 'Ajouter un contrat',
            title: 'Ajouter un contrat',
            description:
                'Lier un client, un service et une règle de récurrence',
        },
        contractsEdit: {
            editHeadTitlePrefix: 'Modifier ',
            terminalNoticePrefix: 'Ce contrat est dans un état final (',
            terminalNoticeEnded: 'terminé',
            terminalNoticeCancelled: 'annulé',
            terminalNoticeSuffix:
                ') : les informations ci-dessous sont conservées à titre historique.',
        },
        contractTransitionActions: {
            pauseLabel: 'Mettre en pause',
            resumeLabel: 'Reprendre',
            endLabel: 'Terminer',
            cancelLabel: 'Annuler',
            pauseTitlePrefix: 'Mettre en pause ',
            resumeTitlePrefix: 'Reprendre ',
            endTitlePrefix: 'Terminer ',
            cancelTitlePrefix: 'Annuler ',
            pauseDescription:
                'Ce contrat cessera de générer de nouvelles missions tant qu’il est en pause. Il peut être repris à tout moment.',
            resumeDescription: 'Ce contrat redevient actif dès maintenant.',
            endDescription:
                'Fin normale et planifiée du contrat. Ce statut est définitif : il ne peut pas être réactivé, un nouveau contrat doit être créé si la relation reprend.',
            cancelDescription:
                'Résiliation anticipée et non planifiée du contrat. Ce statut est définitif : il ne peut pas être réactivé, un nouveau contrat doit être créé si la relation reprend.',
        },
        checklistsIndex: {
            headTitle: 'Checklists',
            title: 'Checklists',
            description:
                'Checklists de contrôle réutilisables pour vos missions',
            addChecklist: 'Ajouter une checklist',
            colName: 'Nom',
            colAssociatedService: 'Service associé',
            colItems: 'Éléments',
            generic: 'Générique',
            itemSuffix: 'élément(s)',
            noChecklistsYet: 'Aucune checklist pour le moment.',
            checklistCountSingular: 'checklist',
            checklistCountPlural: 'checklists',
            tabActive: 'Actives',
            tabInactive: 'Inactives',
            tabAll: 'Toutes',
        },
        checklistsForm: {
            generalInfoTitle: 'Informations générales',
            nameLabel: 'Nom',
            associatedServiceLabel: 'Service associé',
            genericPlaceholder:
                'Checklist générique, applicable à tout service',
            controlItemsTitle: 'Éléments de contrôle',
            itemPlaceholderPrefix: 'Élément ',
            moveUp: 'Monter',
            moveDown: 'Descendre',
            remove: 'Retirer',
            addItem: 'Ajouter un élément',
            submitCreate: 'Créer la checklist',
        },
        checklistsCreate: {
            headTitle: 'Ajouter une checklist',
            title: 'Ajouter une checklist',
            description:
                'Créer une checklist de contrôle réutilisable pour vos missions',
        },
        checklistsEdit: {
            editDescription: 'Modifier cette checklist',
            editNotice:
                'Modifier ces éléments n’affecte jamais les rapports déjà soumis : ils conservent une copie figée de la checklist telle qu’elle était au moment de l’envoi.',
        },
        checklistRowActions: {
            editTooltip: 'Modifier cette checklist',
            deactivateLabel: 'Désactiver',
            reactivateLabel: 'Réactiver',
            deactivateTooltip: 'Désactiver cette checklist',
            reactivateTooltip: 'Réactiver cette checklist',
            deactivateTitlePrefix: 'Désactiver ',
            reactivateTitlePrefix: 'Réactiver ',
            deactivateDescription:
                'Cette checklist ne peut plus être sélectionnée pour un nouveau rapport. Les rapports déjà soumis avec elle restent entièrement consultables.',
            reactivateDescription:
                'Cette checklist redevient sélectionnable pour un nouveau rapport.',
        },
        invoicesIndex: {
            headTitle: 'Factures',
            title: 'Factures',
            description: 'Facturation de votre organisation',
            addInvoice: 'Ajouter une facture',
            tabAll: 'Toutes',
            colNumber: 'Numéro',
            colCustomer: 'Client',
            colIssued: 'Émise',
            colDue: 'Échéance',
            colTotal: 'Total',
            colPaid: 'Payé',
            colBalanceDue: 'Solde dû',
            colStatus: 'Statut',
            colActions: 'Actions',
            noInvoicesYet: 'Aucune facture pour le moment.',
            invoiceCountSingular: 'facture',
            invoiceCountPlural: 'factures',
            customerPlaceholder: 'Client',
            allCustomers: 'Tous les clients',
            invoiceNumberPlaceholder: 'Numéro de facture',
        },
        invoicesForm: {
            generalInformation: 'Informations générales',
            customerLabel: 'Client',
            selectCustomerPlaceholder: 'Sélectionner un client',
            dueDateLabel: "Date d'échéance",
            currencyLabel: 'Devise',
            lineItems: 'Lignes de facture',
            serviceLabel: 'Service',
            customPlaceholder: 'Personnalisé',
            descriptionLabel: 'Description',
            qtyLabel: 'Qté',
            unitPriceLabel: 'Prix unitaire',
            taxPercentLabel: 'TVA %',
            removeLabel: 'Retirer',
            addLineItem: 'Ajouter une ligne',
            subtotal: 'Sous-total',
            tax: 'TVA',
            total: 'Total',
            notesLabel: 'Notes',
        },
        invoicesCreate: {
            headTitle: 'Ajouter une facture',
            title: 'Ajouter une facture',
            description:
                "Créer une facture brouillon — le numéro définitif est attribué à l'émission",
            prefillNotice:
                'Pré-rempli depuis la mission terminée — client, description et prix accepté sont déjà renseignés ci-dessous. Vérifiez et ajustez avant émission si nécessaire.',
            submit: 'Créer la facture',
        },
        invoicesEdit: {
            draftInvoiceFallbackTitle: 'Facture brouillon',
            downloadPdf: 'Télécharger le PDF',
            totalsTitle: 'Totaux',
            totalLabel: 'Total',
            paidLabel: 'Payé',
            balanceDueLabel: 'Solde dû',
            dueDateLabel: "Date d'échéance",
            issuedNotice:
                'Cette facture a été émise : ses lignes et montants sont figés et conservés pour l’historique. Seuls les changements de statut et l’enregistrement de paiements restent possibles.',
            paymentHistoryTitle: 'Historique des paiements',
            noPaymentsYet: 'Aucun paiement enregistré pour le moment.',
            colDate: 'Date',
            colAmount: 'Montant',
            colMethod: 'Méthode',
            colReference: 'Référence',
            colRecordedBy: 'Enregistré par',
            save: 'Enregistrer',
        },
        invoiceRowActions: {
            editSr: 'Modifier',
            viewSr: 'Voir',
            editTooltip: 'Modifier cette facture',
            viewTooltip: 'Voir cette facture',
            deleteSr: 'Supprimer',
            deleteTooltip: 'Supprimer ce brouillon',
            deleteTitle: 'Supprimer cette facture brouillon ?',
            deleteDescription:
                'Cette action est définitive. Seuls les brouillons peuvent être supprimés — une facture émise ne le peut jamais.',
        },
        invoiceTransitionActions: {
            issueLabel: 'Émettre',
            issueConfirmTitle: 'Émettre cette facture ?',
            issueConfirmDescription:
                'Elle recevra un numéro définitif, apparaîtra dans le portail du client, et le client sera notifié immédiatement. Elle ne pourra plus être modifiée après cela — cette action est irréversible.',
            sendLabel: 'Marquer comme envoyée',
            sendConfirmTitle: 'Marquer cette facture comme envoyée ?',
            sendConfirmDescription:
                "Le client a déjà été notifié à l'émission de la facture — ceci enregistre seulement que vous l'avez aussi envoyée par un autre canal (ex. une copie imprimée ou par e-mail).",
            cancelLabel: 'Annuler',
            cancelConfirmTitle: 'Annuler cette facture ?',
            cancelConfirmDescription:
                'Ce statut est définitif : il ne peut pas être réactivé, une nouvelle facture devra être créée si besoin.',
        },
        paymentProofStatus: {
            pending: 'En attente',
            approved: 'Validée',
            declined: 'Refusée',
        },
        paymentProofsCard: {
            title: 'Preuves de paiement',
            submittedByPrefix: 'Envoyée par ',
            teamMemberCashSuffix: " (membre de l'équipe, espèces)",
            unknownSubmitter: 'inconnu',
            onDatePrefix: ' le ',
            referencePrefix: 'Référence : ',
            declinedPrefix: 'Refusée : ',
            validate: 'Valider',
            decline: 'Refuser',
            declineTitle: 'Refuser cette preuve de paiement ?',
            declineDescription:
                'La facture revient à son statut précédent et le client est notifié avec votre motif.',
            declineReasonPlaceholder:
                'ex. le montant ne correspond pas au total de la facture',
            photoAlt: 'Preuve de paiement',
        },
        recordPaymentDialog: {
            trigger: 'Enregistrer un paiement',
            title: 'Enregistrer un paiement',
            remainingBalancePrefix: 'Solde restant dû : ',
            amountLabel: 'Montant',
            paymentMethodLabel: 'Méthode de paiement',
            paymentDateLabel: 'Date de paiement',
            referenceLabel: 'Référence',
            noteLabel: 'Note',
            recordButton: 'Enregistrer',
        },
        paymentsIndex: {
            headTitle: 'Paiements',
            title: 'Paiements',
            description:
                'Historique des paiements enregistrés, toutes factures confondues',
            customerPlaceholder: 'Client',
            allCustomers: 'Tous les clients',
            paymentMethodPlaceholder: 'Méthode de paiement',
            allMethods: 'Toutes les méthodes',
            colReference: 'Référence',
            colCustomer: 'Client',
            colInvoice: 'Facture',
            colDate: 'Date',
            colAmount: 'Montant',
            colMethod: 'Méthode',
            paymentCountSingular: 'paiement',
            paymentCountPlural: 'paiements',
            noPaymentsYet: 'Aucun paiement pour le moment.',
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
            questionSuffix: '?',
            optional: 'optional',
            name: 'Name',
            showPassword: 'Show password',
            hidePassword: 'Hide password',
        },
        organization: {
            heading: 'Organization',
            description: 'General information about your organization',
            viewTeamMembers: 'View team members',
        },
        organizationChoosePlan: {
            headTitle: 'Choose your plan',
            trialNoticePrefix: '"',
            trialNoticeMiddle: '" gets a ',
            trialNoticeSuffix:
                "-day free trial on the plan you pick below — no card required. You'll only be charged for this plan once the trial ends.",
            noTrialNotice:
                "You've already used your free trial on a previous organization, so this one won't get a second one. Pick a plan below — you'll be asked to pay for it on the Billing page before you can start creating jobs.",
            mostPopular: 'Most popular',
            perMonth: '/ month',
            teamMembersSuffix: ' team members',
            unlimited: 'Unlimited',
            jobsPerMonthSuffix: ' jobs / month',
            startTrialPrefix: 'Start my ',
            startTrialSuffix: '-day free trial',
            continueLabel: 'Continue',
        },
        organizationRoles: {
            owner: 'Owner',
            manager: 'Manager',
            employee: 'Employee',
        },
        organizationStatusBadges: {
            memberActive: 'Active',
            memberSuspended: 'Suspended',
            memberRemoved: 'Removed',
            invitationPending: 'Pending',
            invitationAccepted: 'Accepted',
            invitationRevoked: 'Revoked',
            invitationExpired: 'Expired',
        },
        invitationRowActions: {
            resendInvitation: 'Resend invitation',
            revokeInvitation: 'Revoke invitation',
            revokeTitle: 'Revoke this invitation?',
            revokeDescriptionPrefix: 'The invitation sent to ',
            revokeDescriptionSuffix:
                ' will no longer be acceptable. You can send a new one later if needed.',
            back: 'Back',
            revokeInvitationButton: 'Revoke invitation',
        },
        memberRowActions: {
            ownerPlaceholder: 'Owner',
            deactivate: 'Deactivate',
            reactivate: 'Reactivate',
            deactivateTooltip: 'Deactivate this team member',
            reactivateTooltip: 'Reactivate this team member',
            deactivateTitlePrefix: 'Deactivate ',
            reactivateTitlePrefix: 'Reactivate ',
            titleSuffix: '?',
            deactivateDescription:
                'This team member will immediately lose access to the organization until reactivated.',
            reactivateDescription:
                'This team member will regain access to the organization.',
            back: 'Back',
        },
        inviteCollaboratorDialog: {
            inviteButton: 'Invite a team member',
            title: 'Invite a team member',
            description:
                'A real invitation email is sent to this address. The link expires automatically after a few days.',
            emailAddress: 'Email address',
            role: 'Role',
            cancel: 'Cancel',
            sendInvitation: 'Send invitation',
        },
        organizationCollaborators: {
            headTitle: 'Team members',
            membersAndInvitationsForPrefix: 'Members and invitations for ',
            membersTitle: 'Members',
            memberCountSingular: 'member',
            memberCountPlural: 'members',
            inThisOrganization: 'in this organization',
            noMembersYet: 'No members yet.',
            colName: 'Name',
            colStatus: 'Status',
            colJobTitle: 'Job title',
            colAddedOn: 'Added on',
            colRoleActions: 'Role / Actions',
            pendingInvitationsTitle: 'Pending invitations',
            invitationCountSingular: 'invitation',
            invitationCountPlural: 'invitations',
            notYetAccepted: 'not yet accepted',
            noPendingInvitations: 'No pending invitations.',
            colEmail: 'Email',
            colRole: 'Role',
            colExpiresOn: 'Expires on',
            colActions: 'Actions',
            invitationHistoryTitle: 'Invitation history',
        },
        organizationCreate: {
            headTitle: 'Create your organization',
            businessName: 'Business name',
            businessNamePlaceholder: 'Sparkle Cleaning Co',
            businessEmail: 'Business email',
            businessEmailPlaceholder: 'contact@sparkle-cleaning.com',
            phone: 'Phone',
            address: 'Address',
            country: 'Country',
            selectACountry: 'Select a country',
            city: 'City',
            timeZone: 'Time zone',
            selectATimeZone: 'Select a time zone',
            timezoneNotice:
                'All jobs for this organization are displayed in this time zone, regardless of where each team member is physically located.',
            timezoneMultiZoneNotice:
                ' This country spans several time zones — pick the one matching your city.',
            currency: 'Currency',
            selectACurrency: 'Select a currency',
            currencyNotice:
                'Suggested from your country — change it any time in your organization settings. This is never the currency of your ServiceFlow subscription itself, which is always billed in USD through Paddle.',
            postalCode: 'Postal code',
            createMyOrganization: 'Create my organization',
        },
        authLayoutText: {
            'Confirm password': 'Confirm password',
            'This is a secure area of the application. Please confirm your password before continuing.':
                'This is a secure area of the application. Please confirm your password before continuing.',
            'Reset password': 'Reset password',
            'Enter your new password below': 'Enter your new password below',
            'Create your account': 'Create your account',
            'Enter your information to create your account':
                'Enter your information to create your account',
            'Forgot password': 'Forgot password',
            'Enter your email to receive a reset link':
                'Enter your email to receive a reset link',
            'Sign in to your account': 'Sign in to your account',
            'Enter your email and password to continue':
                'Enter your email and password to continue',
            'Client portal': 'Client portal',
            'Create your account and find your cleaning company':
                'Create your account and find your cleaning company',
            'Your request': 'Your request',
            'Status of your request to join a company':
                'Status of your request to join a company',
            'Join an organization': 'Join an organization',
            'Accept an invitation to access your organization':
                'Accept an invitation to access your organization',
            'Create your organization': 'Create your organization',
            "You'll automatically become the owner of this organization":
                "You'll automatically become the owner of this organization",
            'Set up your password to access your client portal account':
                'Set up your password to access your client portal account',
        },
        organizationEdit: {
            headTitle: 'Organization',
            statusActive: 'Active',
            statusSuspended: 'Suspended',
            statusArchived: 'Archived',
            businessName: 'Business name',
            legalName: 'Legal name',
            email: 'Email',
            phone: 'Phone',
            address: 'Address',
            country: 'Country',
            selectACountry: 'Select a country',
            city: 'City',
            timeZone: 'Time zone',
            timezoneNotice:
                'All jobs for this organization are displayed in this time zone, regardless of where each team member is physically located.',
            timezoneMultiZoneNotice:
                ' This country spans several time zones — pick the one matching your city.',
            currency: 'Currency',
            currencyNotice:
                'Used for your customer invoices. Never the currency of your ServiceFlow subscription itself, which is always billed in USD through Paddle.',
            postalCode: 'Postal code',
            paymentDetailsTitle: 'Payment details for customers',
            paymentDetailsDescription:
                'Set this up once — it fills in automatically on every job and invoice. All optional.',
            whoGetsPaid: 'Who gets paid',
            optionalDefault: 'optional default',
            letClientChoose: 'Let the client choose per job',
            companyOption: 'The company (customer sees these payment details)',
            teamMemberCashOption: 'The team member, cash on site',
            whoGetsPaidHint:
                "When set, only the company's own payment details below are ever shown to a client — never an employee's.",
            mobileMoneyNetwork: 'Mobile Money network',
            mobileMoneyNetworkPlaceholder: 'e.g. MTN, Orange, Moov',
            mobileMoneyNumber: 'Mobile Money number',
            mobileMoneyAccountName: 'Mobile Money account name',
            bankName: 'Bank name',
            bankAccountName: 'Bank account name',
            bankAccountNumber: 'Bank account number (IBAN / RIB)',
            cashAccepted: 'Cash is accepted',
            paymentInstructions: 'Payment instructions',
            paymentInstructionsPlaceholder:
                'e.g. Please include your invoice number as the payment reference.',
            save: 'Save',
            beneficiaryName: 'Beneficiary name',
            readOnlyNotice: 'Only the owner can change this information.',
            mobileMoneyAccountsTitle: 'Mobile Money accounts',
            addMobileMoneyAccount: 'Add a Mobile Money account',
            removeAccount: 'Remove',
            bankTransferTitle: 'Bank transfer',
            paypalTitle: 'PayPal',
            paypalLinkOrEmail: 'PayPal email or link',
            paypalPlaceholder: 'you@example.com or https://paypal.me/...',
            activeToggle: 'Active',
            noActivePaymentMethodBanner:
                "Complete your payment methods — your clients can't pay you yet.",
            noActivePaymentMethodSummary: 'No active payment method yet.',
        },
        notificationsIndex: {
            description: 'Every alert, in one place',
            markAllAsRead: 'Mark all as read',
            noNotificationsYet: 'No notifications yet.',
        },
        authLogin: {
            headTitle: 'Sign in',
            tooManyAttempts:
                'Too many login attempts. Please wait a minute and try again.',
            genericError: 'Something went wrong. Please try again.',
            emailAddress: 'Email address',
            emailPlaceholder: 'you@example.com',
            password: 'Password',
            forgotPassword: 'Forgot password?',
            passwordPlaceholder: 'Password',
            rememberMe: 'Remember me',
            signIn: 'Sign in',
            noAccountPrefix: "Don't have an account? ",
            createAnAccount: 'Create an account',
        },
        authRegister: {
            headTitle: 'Create an account',
            fullName: 'Full name',
            fullNamePlaceholder: 'Your full name',
            emailAddress: 'Email address',
            emailPlaceholder: 'you@example.com',
            password: 'Password',
            passwordPlaceholder: 'Password',
            confirmPassword: 'Confirm password',
            confirmPasswordPlaceholder: 'Confirm password',
            createMyAccount: 'Create my account',
            alreadyHaveAccountPrefix: 'Already have an account? ',
            signIn: 'Sign in',
        },
        authForgotPassword: {
            headTitle: 'Forgot password',
            emailAddress: 'Email address',
            emailPlaceholder: 'you@example.com',
            sendResetLink: 'Send reset link',
            orReturnTo: 'Or return to',
            signIn: 'sign in',
        },
        authResetPassword: {
            headTitle: 'Reset password',
            description: 'Enter your new password below',
            emailAddress: 'Email',
            newPassword: 'New password',
            passwordPlaceholder: 'Password',
            confirmPassword: 'Confirm password',
            confirmPasswordPlaceholder: 'Confirm password',
            resetPassword: 'Reset password',
        },
        authConfirmPassword: {
            headTitle: 'Confirm password',
            passkeyLabel: 'Confirm with a passkey',
            passkeyLoadingLabel: 'Confirming...',
            orSeparator: 'Or confirm with your password',
            password: 'Password',
            passwordPlaceholder: 'Password',
            confirmPassword: 'Confirm password',
        },
        authTwoFactorChallenge: {
            headTitle: 'Two-factor authentication',
            recoveryCodeTitle: 'Recovery code',
            recoveryCodeDescription:
                'Please confirm access to your account by entering one of your emergency recovery codes.',
            useAuthCodeToggle: 'use an authentication code',
            authCodeTitle: 'Authentication code',
            authCodeDescription:
                'Enter the authentication code provided by your authenticator app.',
            useRecoveryCodeToggle: 'use a recovery code',
            recoveryCodePlaceholder: 'Enter the recovery code',
            continueButton: 'Continue',
            orYouCanPrefix: 'or you can ',
        },
        clientGuestLanding: {
            headTitle: 'Client portal',
            accountStepIntro:
                'Create your client account to request services from any cleaning company on ServiceFlow.',
            fullName: 'Full name',
            fullNamePlaceholder: 'Your full name',
            emailAddress: 'Email address',
            emailPlaceholder: 'you@example.com',
            password: 'Password',
            passwordPlaceholder: 'Password',
            confirmPassword: 'Confirm password',
            confirmPasswordPlaceholder: 'Confirm password',
            continueButton: 'Continue',
            alreadyHaveAccountPrefix: 'Already have an account? ',
            logIn: 'Log in',
            companyStepIntro:
                "Choose the cleaning company you want to work with. They'll need to accept your request before you can order a service.",
            searchPlaceholder: 'Search by name or city',
            noCompaniesFound: 'No companies found.',
            sendRequest: 'Send request',
        },
        clientAcceptInvitation: {
            invalidHeadTitle: 'Invalid invitation',
            setupHeadTitle: 'Set up your client portal access',
            invalidTitle: 'This invitation link is no longer valid',
            invalidDescription:
                'It may have already been used or expired. Ask the company that invited you to resend the invitation from your customer record.',
            backToSignIn: 'Back to client sign in',
            welcomePrefix: 'Welcome, ',
            welcomeSuffix:
                '. Choose a password to finish setting up your account.',
            password: 'Password',
            passwordPlaceholder: 'At least 8 characters',
            confirmPassword: 'Confirm password',
            confirmPasswordPlaceholder: 'Repeat your password',
            activateButton: 'Activate my account',
        },
        clientJoinRequestStatus: {
            headTitle: 'Your request',
            declinedTitleSuffix: ' declined your request',
            declinedDescription:
                'Contact them directly for details, or log out and send a request to a different company.',
            waitingTitle: 'Waiting for acceptance',
            waitingDescriptionJoinPrefix: 'Your request to join ',
            waitingDescriptionSentSuffix: ' was sent',
            onDatePrefix: ' on ',
            waitingDescriptionTail:
                "You'll be notified as soon as they respond — you can't request services until then.",
            browseOtherCompanies: 'Browse other companies',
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
            bankTransfer: 'Bank transfer',
            paypal: 'PayPal',
            cashAccepted: 'Cash is accepted.',
            contactToArrange: 'Please contact us to arrange payment.',
            copyButton: 'Copy',
            copiedFeedback: 'Copied!',
            notConfiguredYet:
                "The company hasn't set up its payment details yet.",
        },
        paymentOneTap: {
            cash: 'Cash',
            mobileMoney: 'Mobile Money',
            bankTransfer: 'Bank transfer',
            cheque: 'Cheque',
            card: 'Card',
            paypal: 'PayPal',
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
        ownerAppointments: {
            myJobsTitle: 'My jobs',
            jobsTitle: 'Jobs',
            jobsDescription: "Your organization's job schedule",
            calendar: 'Calendar',
            addAJob: 'Add a job',
            pendingRequestsNotice: 'pending job request(s) from customers',
            review: 'Review →',
            awaitingValidationNotice: 'job(s) awaiting your validation',
            tabAll: 'All',
            tabNoShows: 'No-shows',
            customer: 'Customer',
            service: 'Service',
            teamMember: 'Team member',
            allCustomers: 'All customers',
            allServices: 'All services',
            allTeamMembers: 'All team members',
            colDate: 'Date',
            colTime: 'Time',
            colCustomer: 'Customer',
            colService: 'Service',
            colTeamMember: 'Team member',
            colDuration: 'Duration',
            colStatus: 'Status',
            colActions: 'Actions',
            jobsCount: 'job(s)',
            noJobsForYou: 'No jobs for you right now. Take a break.',
            noJobsYet: 'No jobs yet.',
            noTeamMemberAssigned: 'No team member assigned',
            openJob: 'Open job',
        },
        transitionActions: {
            confirm: 'Confirm',
            confirmTitle: 'Confirm this job?',
            confirmDescription:
                'The customer and the team member are notified that the job is confirmed.',
            noShow: 'No-show',
            noShowTitle: 'Mark this job as a no-show?',
            noShowDescription:
                'The customer did not show up. This status is final.',
            start: 'Start',
            complete: 'Complete',
            completeTitle: 'Mark this job as done?',
            completeDescription:
                'An owner or manager will review and validate it before the customer is notified that the service is complete.',
            notes: 'Notes',
            optional: '(optional)',
            validate: 'Validate',
            validateTitle: 'Validate this job?',
            validateDescription:
                'The customer will be notified right away that their service is complete, with the before/after photos. This status is final.',
            sendBackForCorrection: 'Send back for correction',
            correctionTitle: 'Send back for correction',
            correctionDescription:
                'The job goes back to "In progress" for the assigned team member. The customer is never notified of this — they only hear from us once the job is validated.',
            reason: 'Reason',
            reasonOptional: 'Reason (optional)',
            reschedule: 'Reschedule',
            rescheduleTitle: 'Reschedule the job',
            rescheduleDescription:
                'The current job will be cancelled and replaced by a new one, with the same assignments.',
            newDateTime: 'New date and time',
            cancel: 'Cancel',
            cancelTitle: 'Cancel this job?',
            cancelDescription: 'This status is final.',
            cancelJob: 'Cancel job',
            back: 'Back',
            sendBack: 'Send back',
        },
        appointmentForm: {
            addJobTitle: 'Add a job',
            addJobDescription: 'Schedule a job for a customer',
            customerAndService: 'Customer and service',
            linkedContract: 'Linked contract',
            optional: '(optional)',
            noContractOneOff: 'No contract — one-off job',
            customer: 'Customer',
            selectCustomer: 'Select a customer',
            service: 'Service',
            selectActiveService: 'Select an active service',
            noDefaultPrice: 'No default price set — ',
            minSuffix: 'min',
            title: 'Title',
            scheduling: 'Scheduling',
            startDateTime: 'Start date and time',
            estimatedEndTime: 'Estimated end time',
            selectServiceAndDate: 'Select a service and a start date.',
            teamMember: 'Team member',
            notAssignedYet: 'Not assigned yet',
            oneTeamMemberHint:
                'One team member per job for now — availability conflicts are checked by the server when saving.',
            address: 'Address',
            whereJobTakesPlace: 'Where the job takes place',
            additionalInfo: 'Additional information',
            notes: 'Notes',
            createJob: 'Create job',
            cancel: 'Cancel',
        },
        clientMessagesCard: {
            title: 'Messages with the customer',
            noMessagesYet: 'No messages yet.',
            replyPlaceholder: 'Reply to the customer...',
            send: 'Send',
        },
        internalMessagesCard: {
            title: 'Team notes',
            visibilityNote:
                'Visible to the team only (owner, manager, assigned member) — never shown to the customer.',
            noNotesYet: 'No internal notes yet.',
            leaveNotePlaceholder: 'Leave a note for the team...',
            send: 'Send',
        },
        priceAdjustment: {
            title: 'On-site price adjustment',
            statusPending: 'Pending',
            statusApproved: 'Approved',
            statusDeclined: 'Declined',
            explainer:
                'If the real work differs from the request, you can propose a new price before starting. The job cannot start until it is agreed by everyone.',
            proposedPrice: 'Proposed price',
            proposedBy: 'Proposed by',
            reason: 'Reason',
            declineReason: 'Decline reason',
            proposeDifferentPrice: 'Propose a different price',
            approve: 'Approve',
            decline: 'Decline',
            proposeTitle: 'Propose a new price',
            proposeDescription:
                'Sent to the owner/manager for review — the job cannot start until it is approved or declined.',
            newPrice: 'New price',
            back: 'Back',
            sendForReview: 'Send for review',
            approveTitle: 'Approve the price adjustment?',
            approveDescriptionPrefix: 'Leave blank to approve exactly',
            approveDescriptionSuffix:
                ', or enter your own corrected amount instead.',
            correctedPriceOptional: 'Corrected price (optional)',
            declineTitle: 'Decline the price adjustment?',
            declineDescription:
                'The original price stays unchanged. The team member is notified.',
        },
        appointmentAssignments: {
            noneAssignedYet: 'No team member assigned yet.',
            remove: 'Remove',
            assignTeamMember: 'Assign a team member',
            assign: 'Assign',
        },
        cameraCaptureDialog: {
            cameraNotAccessible:
                'The camera is not accessible on this device or browser (insecure connection, or no camera detected). Picking photos from the gallery is not offered instead — try again with the camera on a different device or browser.',
            cameraAccessDenied:
                'Camera access was denied or failed. Allow camera access for this site in your browser settings, then try again — the gallery is not offered instead.',
            retake: 'Retake',
            usePhoto: 'Use this photo',
            capture: 'Capture',
            done: 'Done',
        },
        appointmentPhotos: {
            delete: 'Delete',
            noPhotoYet: 'No photo yet.',
            takeAPhoto: 'Take a photo',
            takeAnotherPhoto: 'Take another photo',
            beforeLabel: 'Before',
            afterLabel: 'After',
            safetyNotice:
                'Photograph only the room you cleaned. Never photograph bedrooms, people, or personal belongings.',
            doneStartJob: 'Done — start the job',
            doneFinishJob: 'Done — finish the job',
            otherPhotos: 'Other photos',
            deleteThisPhoto: 'Delete this photo?',
            actionIsPermanent: 'This action is permanent.',
            photoCountSingular: 'photo',
            photoCountPlural: 'photos',
        },
        appointmentCalendar: {
            headTitle: 'Job calendar',
            title: 'Calendar',
            description: "Schedule view of your organization's jobs",
            list: 'List',
            addJob: 'Add a job',
            add: 'Add',
            today: 'Today',
            viewDay: 'Day',
            viewWeek: 'Week',
            viewMonth: 'Month',
            weekdayMon: 'Mon',
            weekdayTue: 'Tue',
            weekdayWed: 'Wed',
            weekdayThu: 'Thu',
            weekdayFri: 'Fri',
            weekdaySat: 'Sat',
            weekdaySun: 'Sun',
            teamMemberPlaceholder: 'Team member',
            allTeamMembers: 'All team members',
            statusPlaceholder: 'Status',
            allStatuses: 'All statuses',
            more: 'more',
            noJobsThisMonth: 'No jobs this month.',
            nothingScheduled: 'Nothing scheduled',
            noJobsOnThisDay: 'No jobs on this day.',
        },
        reportCreate: {
            correctReportHeadTitle: 'Correct report',
            submitReportHeadTitle: 'Submit a report',
            correctTheReport: 'Correct the report',
            submitAJobReport: 'Submit a job report',
            correctionNotice:
                'This submission creates a new, separate report linked to the corrected report. The original report stays unchanged and remains viewable.',
            checklist: 'Checklist',
            noChecklistPlaceholder: 'No checklist — notes and photos only',
            compliant: 'Compliant',
            commentOptional: 'Comment (optional)',
            notesPlaceholder:
                'Observations, notes for the customer or the team...',
            photosAutoAttachedNotice:
                "Photos already taken during the job are automatically attached to the report when it's submitted.",
            submitCorrection: 'Submit correction',
            submitReport: 'Submit report',
        },
        appointmentDetail: {
            createInvoice: 'Create invoice',
            cancellationReason: 'Cancellation reason:',
            rescheduledTo: 'Rescheduled to',
            aNewJob: 'a new job',
            customer: 'Customer',
            name: 'Name',
            phone: 'Phone',
            address: 'Address',
            generalInformation: 'General information',
            title: 'Title',
            notes: 'Notes',
            optional: '(optional)',
            whereJobTakesPlace: 'Where the job takes place',
            scheduledStart: 'Scheduled start',
            scheduledEnd: 'Scheduled end',
            actualStart: 'Actual start',
            actualEnd: 'Actual end',
            elapsedTime: 'Elapsed time',
            actualDuration: 'Actual duration',
            price: 'Price',
            taxRate: 'Tax rate',
            save: 'Save',
            cancel: 'Cancel',
            assignedTeamMembers: 'Assigned team members',
            photos: 'Photos',
            jobReports: 'Job reports',
            submitAReport: 'Submit a report',
            noReportYet: 'No report submitted yet.',
            reportOnlyAfterCompleted:
                'The report can only be submitted once the job is completed.',
            correction: 'Correction',
            initialReport: 'Initial report',
            correct: 'Correct',
            photosAttached: 'photo(s) attached',
            history: 'History',
            noChangesRecorded: 'No changes recorded.',
        },
        ownerRequests: {
            title: 'Job requests',
            description:
                'Requests submitted by customers from the client portal',
            statusPending: 'Pending',
            statusAwaitingPriceAcceptance: 'Price offer sent',
            statusApproved: 'Approved',
            statusDeclined: 'Declined',
            cashToTeamMember: 'Cash to team member',
            payCompanyDirectly: 'Pay company directly',
            notSpecified: 'Not specified',
            noPendingRequests: 'No pending requests.',
            preferred: 'Preferred:',
            preferredAsap: 'Preferred: as soon as possible',
            customerProposed: 'Customer proposed:',
            payment: 'Payment:',
            requestAttachment: 'Request attachment',
            offerAPrice: 'Offer a price',
            decline: 'Decline',
            asSoonAsPossible: 'As soon as possible',
            offered: 'Offered:',
            editPrice: 'Edit price',
            editPriceOfferTitle: 'Edit the price offer',
            sendPriceOfferTitle: 'Send a price offer',
            editOfferDescription:
                "This replaces the offer currently waiting on the customer's answer — they'll be notified of the new price. The price is never locked in until they accept it.",
            sendOfferDescription:
                "The customer must accept this before any team member is sent. You can still change the price later, as long as they haven't accepted yet.",
            finalPrice: 'Final price',
            dateAndTime: 'Date and time',
            teamMember: 'Team member',
            selectTeamMember: 'Select a team member',
            back: 'Back',
            sendUpdatedOffer: 'Send updated offer',
            sendOffer: 'Send offer',
            declineRequestTitle: 'Decline this request?',
            customerWillBeNotified: 'The customer will be notified.',
            reasonOptional: 'Reason (optional)',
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
            planLabelPrefix: 'Plan',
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
        breadcrumbLabels: {
            Add: 'Add',
            Appearance: 'Appearance',
            Billing: 'Billing',
            Calendar: 'Calendar',
            Chat: 'Chat',
            Checklists: 'Checklists',
            Contracts: 'Contracts',
            Customers: 'Customers',
            Dashboard: 'Dashboard',
            Detail: 'Detail',
            Edit: 'Edit',
            'Email test': 'Email test',
            Invoices: 'Invoices',
            'Job requests': 'Job requests',
            Jobs: 'Jobs',
            Organization: 'Organization',
            Payments: 'Payments',
            Profile: 'Profile',
            Report: 'Report',
            Security: 'Security',
            Services: 'Services',
            'Team members': 'Team members',
        },
        settingsLayout: {
            heading: 'Settings',
            description: 'Manage your profile and account settings',
        },
        settingsAppearance: {
            srOnlyTitle: 'Appearance settings',
            title: 'Appearance',
            description: 'Choose the interface theme',
        },
        settingsMailTest: {
            title: 'Email test',
            description:
                'Send a real test email to confirm outgoing mail actually works',
            activeMailer: 'Active mailer:',
            from: 'From:',
            logMailerWarningPrefix: 'The ',
            logMailerWarningMiddle:
                ' mailer only writes emails to the server log — nothing is ever actually sent. Set ',
            logMailerWarningMiddle2: ' in your production ',
            logMailerWarningSuffix:
                ' with a real provider (Brevo, Resend, Gmail...) before relying on password resets, invitations, job confirmations or invoice emails reaching anyone.',
            sendTestEmailTo: 'Send test email to',
            sendTestEmail: 'Send test email',
            successNote:
                'A successful result here only means the mailer accepted the message for delivery — always check the destination inbox (and its spam folder) to confirm it really arrived.',
        },
        settingsProfile: {
            title: 'Profile',
            description: 'Update your name and email address',
            emailAddress: 'Email address',
            fullNamePlaceholder: 'Full name',
            emailAddressPlaceholder: 'Email address',
            save: 'Save',
        },
        deleteUser: {
            title: 'Delete account',
            description: 'Delete your account and all of its resources',
            warning: 'Warning',
            warningDescription:
                'Please proceed with caution, this action cannot be undone.',
            deleteAccount: 'Delete account',
            confirmTitle: 'Are you sure you want to delete your account?',
            confirmDescription:
                "Once your account is deleted, all of its resources and data will be permanently erased. Please enter your password to confirm you'd like to permanently delete your account.",
            password: 'Password',
            cancel: 'Cancel',
        },
        settingsSecurity: {
            title: 'Security',
            updatePasswordTitle: 'Update password',
            updatePasswordDescription:
                'Use a long, random password to keep your account secure',
            currentPassword: 'Current password',
            newPassword: 'New password',
            confirmPassword: 'Confirm password',
            save: 'Save',
        },
        twoFactorAuth: {
            title: 'Two-factor authentication',
            description: 'Manage your two-factor authentication settings',
            enabledInfo:
                'You will be prompted for a secure, random pin during login, which you can retrieve from the TOTP-supported application on your phone.',
            disable2fa: 'Disable 2FA',
            disabledInfo:
                'When you enable two-factor authentication, you will be prompted for a secure pin during login. This pin can be retrieved from a TOTP-supported application on your phone.',
            continueSetup: 'Continue setup',
            enable2fa: 'Enable 2FA',
        },
        twoFactorRecoveryCodes: {
            title: '2FA recovery codes',
            description:
                'Recovery codes let you regain access if you lose your 2FA device. Store them in a secure password manager.',
            hideCodes: 'Hide recovery codes',
            viewCodes: 'View recovery codes',
            regenerateCodes: 'Regenerate codes',
            loadingLabel: 'Loading recovery codes',
            recoveryCodesLabel: 'Recovery codes',
            regenerateWarningPrefix:
                'Each recovery code can be used once to access your account and will be removed after use. If you need more, click ',
            regenerateWarningBold: 'Regenerate codes',
            regenerateWarningSuffix: ' above.',
        },
        twoFactorSetupModal: {
            enabledTitle: 'Two-factor authentication enabled',
            enabledDescription:
                'Two-factor authentication is now enabled. Scan the QR code or enter the setup key in your authenticator app.',
            close: 'Close',
            verifyTitle: 'Verify authentication code',
            verifyDescription:
                'Enter the 6-digit code from your authenticator app',
            continueLabel: 'Continue',
            enableTitle: 'Enable two-factor authentication',
            enableDescription:
                'To finish enabling two-factor authentication, scan the QR code or enter the setup key in your authenticator app',
            orEnterManually: 'or, enter the code manually',
            back: 'Back',
            confirm: 'Confirm',
        },
        alertError: {
            defaultTitle: 'Something went wrong.',
        },
        managePasskeys: {
            title: 'Passkeys',
            description: 'Manage your passkeys for passwordless sign-in',
            noPasskeysYet: 'No passkeys yet',
            addPasskeyHint: 'Add a passkey to sign in without a password',
        },
        passkeyItem: {
            remove: 'Remove',
            removePasskeyTitle: 'Remove passkey',
            removePasskeyConfirmPrefix: 'Are you sure you want to remove the "',
            removePasskeyConfirmSuffix:
                '" passkey? You will no longer be able to use it to sign in.',
            cancel: 'Cancel',
            removing: 'Removing...',
            removePasskey: 'Remove passkey',
            addedPrefix: 'Added ',
            lastUsedPrefix: 'Last used ',
        },
        passkeyRegister: {
            notSupported: 'Passkeys are not supported in this browser.',
            addPasskey: 'Add passkey',
            passkeyName: 'Passkey name',
            passkeyNamePlaceholder: 'e.g., MacBook Pro, iPhone',
            nameHint: 'A name helps you identify this passkey later.',
            registering: 'Registering...',
            registerPasskey: 'Register passkey',
            cancel: 'Cancel',
        },
        passkeyVerify: {
            signInWithPasskey: 'Sign in with a passkey',
            authenticating: 'Authenticating...',
            orContinueWithEmail: 'Or continue with email',
        },
        customerStatus: {
            active: 'Active',
            archived: 'Archived',
        },
        customerPortalStatus: {
            notInvited: 'Not invited',
            invited: 'Invitation sent',
            active: 'Account active',
        },
        activeInactiveStatus: {
            active: 'Active',
            inactive: 'Inactive',
        },
        customersIndex: {
            headTitle: 'Customers',
            title: 'Customers',
            description: "Your organization's customers",
            addCustomer: 'Add a customer',
            joinRequestWaitingSingular: 'client request waiting',
            joinRequestWaitingPlural: 'client requests waiting',
            accept: 'Accept',
            decline: 'Decline',
            searchPlaceholder: 'Name, email, phone, number...',
            colCustomer: 'Customer',
            colNo: 'No.',
            colPhone: 'Phone',
            colEmail: 'Email',
            colCreatedOn: 'Created on',
            noCustomerMatch: 'No customer matches your search.',
            noCustomersYet: 'No customers yet.',
            customerCountSingular: 'customer',
            customerCountPlural: 'customers',
            tabActive: 'Active',
            tabArchived: 'Archived',
            tabAll: 'All',
        },
        customersForm: {
            nameLabel: 'Name',
            emailLabel: 'Email',
            emailInviteNotice:
                'If provided, the customer automatically receives an email invitation to set up their own client portal account.',
            phoneLabel: 'Phone',
            addressLabel: 'Address',
            notesLabel: 'Internal notes',
            photoConsentLabel:
                'I authorize before/after photos of cleaned areas to be taken, to verify the work performed.',
            duplicateWarningTitle: 'Potential duplicate customer',
            duplicateWarningBodyCreate:
                'An existing customer shares the same email or phone number:',
            duplicateWarningBodyEdit:
                'Another existing customer shares the same email or phone number:',
            createAnyway: 'Create anyway',
            saveAnyway: 'Save anyway',
        },
        customersCreate: {
            headTitle: 'Add a customer',
            title: 'Add a customer',
            description: 'Save the information for a new customer',
            submit: 'Create customer',
        },
        customersEdit: {
            editHeadTitlePrefix: 'Edit ',
            customerNumberPrefix: 'Customer ',
            portalAccessLabel: 'Client portal access',
            portalActiveNotice:
                'This customer can sign in at /login with their email to track their own jobs, contracts and invoices.',
            portalInvitedNotice:
                'An invitation email was sent. The customer can use it to set their own password and sign in.',
            portalNotInvitedWithEmail: 'No invitation has been sent yet.',
            portalNotInvitedNoEmail:
                'Add an email address to invite this customer to the client portal.',
            resendInvitation: 'Resend invitation',
            sendInvitation: 'Send invitation',
        },
        customerRowActions: {
            editTooltip: 'Edit this customer',
            archiveLabel: 'Archive',
            restoreLabel: 'Restore',
            archiveTooltip: 'Archive this customer',
            restoreTooltip: 'Restore this customer',
            archiveTitlePrefix: 'Archive ',
            restoreTitlePrefix: 'Restore ',
            archiveDescription:
                'This customer will be moved to archived customers. You can restore it at any time — no data is lost.',
            restoreDescription:
                'This customer will become active again and visible in the main list.',
        },
        servicesIndex: {
            headTitle: 'Services',
            title: 'Services',
            description: "Your organization's service catalog",
            addService: 'Add a service',
            searchPlaceholder: 'Service name...',
            colName: 'Name',
            colDuration: 'Duration',
            colPrice: 'Price',
            colTax: 'Tax',
            notSet: 'Not set',
            minutesSuffix: 'min',
            noServiceMatch: 'No service matches your search.',
            noServicesYet: 'No services yet.',
            serviceCountSingular: 'service',
            serviceCountPlural: 'services',
            tabActive: 'Active',
            tabInactive: 'Inactive',
            tabAll: 'All',
        },
        servicesForm: {
            nameLabel: 'Name',
            descriptionLabel: 'Description',
            iconLabel: 'Icon',
            referencePriceLabel: 'Reference price',
            referencePricePlaceholder: 'Set later, per request',
            currencyLabel: 'Currency',
            priceNeverShownNotice:
                'Never shown to customers. The team sets the real, final price on each request.',
            taxRateLabel: 'Tax rate (%)',
            estimatedDurationLabel: 'Estimated duration (minutes)',
            whoCanSeeTitle: 'Who can see this service?',
            allCustomersLabel: 'All customers',
            allCustomersDescription:
                'Every customer can see and request this service.',
            specificCustomersLabel: 'Specific customers',
            specificCustomersDescription:
                'Only the customers you pick below can see this service.',
            customersLabel: 'Customers',
            noCustomersYet: 'No customers yet — add one first.',
        },
        servicesCreate: {
            headTitle: 'Add a service',
            title: 'Add a service',
            description: 'Add a service to your catalog',
            quickAddTitle: 'Quick add',
            quickAddNotice:
                'Tap a common cleaning/washing service to fill the form below — nothing is saved until you submit.',
            activeAsCreatedLabel: "Active as soon as it's created",
            submit: 'Create service',
        },
        servicesEdit: {
            editDescription: 'Edit this service',
            statusManagedNotice:
                'The active/inactive status is managed from the services list. Editing this information never affects contracts already created with this service.',
        },
        serviceRowActions: {
            editTooltip: 'Edit this service',
            deactivateLabel: 'Deactivate',
            reactivateLabel: 'Reactivate',
            deactivateTooltip: 'Deactivate this service',
            reactivateTooltip: 'Reactivate this service',
            deactivateTitlePrefix: 'Deactivate ',
            reactivateTitlePrefix: 'Reactivate ',
            deactivateDescription:
                "This service will no longer appear in new bookings and can't be assigned to a new contract. Existing contracts that use it are not affected.",
            reactivateDescription:
                'This service will become selectable for a new contract again.',
        },
        contractFrequency: {
            once: 'One time',
            daily: 'Daily',
            weekly: 'Weekly',
            monthly: 'Monthly',
        },
        contractsIndex: {
            headTitle: 'Contracts',
            title: 'Contracts',
            description: "Your organization's contracts and recurrences",
            addContract: 'Add a contract',
            colCustomer: 'Customer',
            colService: 'Service',
            colTitle: 'Title',
            colPrice: 'Price',
            colFrequency: 'Frequency',
            colStart: 'Start',
            colEnd: 'End',
            noContractsYet: 'No contracts yet.',
            contractCountSingular: 'contract',
            contractCountPlural: 'contracts',
            tabAll: 'All',
            tabActive: 'Active',
            tabPaused: 'Paused',
            tabEnded: 'Ended',
            tabCancelled: 'Cancelled',
            customerPlaceholder: 'Customer',
            allCustomers: 'All customers',
            servicePlaceholder: 'Service',
            allServices: 'All services',
            frequencyPlaceholder: 'Frequency',
            allFrequencies: 'All frequencies',
            editTooltip: 'Edit this contract',
        },
        contractsForm: {
            customerAndServiceTitle: 'Customer and service',
            customerLabel: 'Customer',
            selectCustomerPlaceholder: 'Select a customer',
            serviceLabel: 'Service',
            selectServicePlaceholder: 'Select an active service',
            titleLabel: 'Title',
            pricingTitle: 'Contract pricing',
            priceLabel: 'Price',
            taxRateLabel: 'Tax rate (%)',
            currencyLabel: 'Currency',
            pricingHintCreate:
                'Pre-filled from the selected service — freely editable. Once the contract is created, these values are never recalculated from the catalog again. If you change the currency, the price is never converted automatically.',
            recurrenceTitle: 'Recurrence',
            frequencyLabel: 'Frequency',
            jobDateLabel: 'Job date',
            intervalLabel: 'Interval',
            intervalUnitDays: 'days',
            intervalUnitWeeks: 'weeks',
            intervalUnitMonths: 'months',
            daysOfWeekLabel: 'Days of the week',
            weekdayMon: 'Mon',
            weekdayTue: 'Tue',
            weekdayWed: 'Wed',
            weekdayThu: 'Thu',
            weekdayFri: 'Fri',
            weekdaySat: 'Sat',
            weekdaySun: 'Sun',
            dayOfMonthLabel: 'Day of the month',
            dayOfMonthHint:
                "If the month doesn't have this day, the job will be generated on the last available day of the month.",
            startTimeLabel: 'Start time',
            ruleStartDateLabel: 'Rule start date',
            ruleEndDateLabel: 'Rule end date',
            datesAndNotesTitle: 'Contract dates and notes',
            contractStartDateLabel: 'Contract start date',
            endDateLabel: 'End date',
            notesLabel: 'Notes',
            submitCreate: 'Create contract',
        },
        contractsCreate: {
            headTitle: 'Add a contract',
            title: 'Add a contract',
            description: 'Link a customer, a service, and a recurrence rule',
        },
        contractsEdit: {
            editHeadTitlePrefix: 'Edit ',
            terminalNoticePrefix: 'This contract is in a terminal state (',
            terminalNoticeEnded: 'ended',
            terminalNoticeCancelled: 'cancelled',
            terminalNoticeSuffix:
                '): the information below is kept for historical reference.',
        },
        contractTransitionActions: {
            pauseLabel: 'Pause',
            resumeLabel: 'Resume',
            endLabel: 'End',
            cancelLabel: 'Cancel',
            pauseTitlePrefix: 'Pause ',
            resumeTitlePrefix: 'Resume ',
            endTitlePrefix: 'End ',
            cancelTitlePrefix: 'Cancel ',
            pauseDescription:
                'This contract will stop generating new jobs while paused. It can be resumed at any time.',
            resumeDescription:
                'This contract becomes active again starting now.',
            endDescription:
                'Normal, planned end of the contract. This status is final: it cannot be reactivated, a new contract must be created if the relationship resumes.',
            cancelDescription:
                'Early, unplanned termination of the contract. This status is final: it cannot be reactivated, a new contract must be created if the relationship resumes.',
        },
        checklistsIndex: {
            headTitle: 'Checklists',
            title: 'Checklists',
            description: 'Reusable control checklists for your jobs',
            addChecklist: 'Add a checklist',
            colName: 'Name',
            colAssociatedService: 'Associated service',
            colItems: 'Items',
            generic: 'Generic',
            itemSuffix: 'item(s)',
            noChecklistsYet: 'No checklists yet.',
            checklistCountSingular: 'checklist',
            checklistCountPlural: 'checklists',
            tabActive: 'Active',
            tabInactive: 'Inactive',
            tabAll: 'All',
        },
        checklistsForm: {
            generalInfoTitle: 'General information',
            nameLabel: 'Name',
            associatedServiceLabel: 'Associated service',
            genericPlaceholder: 'Generic checklist, applicable to any service',
            controlItemsTitle: 'Control items',
            itemPlaceholderPrefix: 'Item ',
            moveUp: 'Move up',
            moveDown: 'Move down',
            remove: 'Remove',
            addItem: 'Add an item',
            submitCreate: 'Create checklist',
        },
        checklistsCreate: {
            headTitle: 'Add a checklist',
            title: 'Add a checklist',
            description: 'Create a reusable control checklist for your jobs',
        },
        checklistsEdit: {
            editDescription: 'Edit this checklist',
            editNotice:
                'Editing these items never affects reports already submitted: they keep a frozen copy of the checklist as it was at submission time.',
        },
        checklistRowActions: {
            editTooltip: 'Edit this checklist',
            deactivateLabel: 'Deactivate',
            reactivateLabel: 'Reactivate',
            deactivateTooltip: 'Deactivate this checklist',
            reactivateTooltip: 'Reactivate this checklist',
            deactivateTitlePrefix: 'Deactivate ',
            reactivateTitlePrefix: 'Reactivate ',
            deactivateDescription:
                'This checklist can no longer be selected for a new report. Reports already submitted using it remain fully viewable.',
            reactivateDescription:
                'This checklist becomes selectable again for a new report.',
        },
        invoicesIndex: {
            headTitle: 'Invoices',
            title: 'Invoices',
            description: "Your organization's invoicing",
            addInvoice: 'Add an invoice',
            tabAll: 'All',
            colNumber: 'Number',
            colCustomer: 'Customer',
            colIssued: 'Issued',
            colDue: 'Due',
            colTotal: 'Total',
            colPaid: 'Paid',
            colBalanceDue: 'Balance due',
            colStatus: 'Status',
            colActions: 'Actions',
            noInvoicesYet: 'No invoices yet.',
            invoiceCountSingular: 'invoice',
            invoiceCountPlural: 'invoices',
            customerPlaceholder: 'Customer',
            allCustomers: 'All customers',
            invoiceNumberPlaceholder: 'Invoice number',
        },
        invoicesForm: {
            generalInformation: 'General information',
            customerLabel: 'Customer',
            selectCustomerPlaceholder: 'Select a customer',
            dueDateLabel: 'Due date',
            currencyLabel: 'Currency',
            lineItems: 'Line items',
            serviceLabel: 'Service',
            customPlaceholder: 'Custom',
            descriptionLabel: 'Description',
            qtyLabel: 'Qty',
            unitPriceLabel: 'Unit price',
            taxPercentLabel: 'Tax %',
            removeLabel: 'Remove',
            addLineItem: 'Add a line item',
            subtotal: 'Subtotal',
            tax: 'Tax',
            total: 'Total',
            notesLabel: 'Notes',
        },
        invoicesCreate: {
            headTitle: 'Add an invoice',
            title: 'Add an invoice',
            description:
                'Create a draft invoice — the final number is assigned when issued',
            prefillNotice:
                'Pre-filled from the completed job — customer, description and the accepted price are already set below. Review and adjust before issuing if needed.',
            submit: 'Create invoice',
        },
        invoicesEdit: {
            draftInvoiceFallbackTitle: 'Draft invoice',
            downloadPdf: 'Download PDF',
            totalsTitle: 'Totals',
            totalLabel: 'Total',
            paidLabel: 'Paid',
            balanceDueLabel: 'Balance due',
            dueDateLabel: 'Due date',
            issuedNotice:
                'This invoice has been issued: its line items and amounts are frozen and kept for historical record. Only status transitions and recording payments remain possible.',
            paymentHistoryTitle: 'Payment history',
            noPaymentsYet: 'No payments recorded yet.',
            colDate: 'Date',
            colAmount: 'Amount',
            colMethod: 'Method',
            colReference: 'Reference',
            colRecordedBy: 'Recorded by',
            save: 'Save',
        },
        invoiceRowActions: {
            editSr: 'Edit',
            viewSr: 'View',
            editTooltip: 'Edit this invoice',
            viewTooltip: 'View this invoice',
            deleteSr: 'Delete',
            deleteTooltip: 'Delete this draft',
            deleteTitle: 'Delete this draft invoice?',
            deleteDescription:
                'This action is permanent. Only drafts can be deleted — an issued invoice can never be.',
        },
        invoiceTransitionActions: {
            issueLabel: 'Issue',
            issueConfirmTitle: 'Issue this invoice?',
            issueConfirmDescription:
                "It will be assigned a final number, appear in the customer's portal, and the customer will be notified immediately. It can no longer be edited after this — this action is irreversible.",
            sendLabel: 'Mark as sent',
            sendConfirmTitle: 'Mark this invoice as sent?',
            sendConfirmDescription:
                'The customer was already notified when the invoice was issued — this only records that you also sent it through another channel (e.g. a printed or emailed copy).',
            cancelLabel: 'Cancel',
            cancelConfirmTitle: 'Cancel this invoice?',
            cancelConfirmDescription:
                'This status is final: it cannot be reactivated, and a new invoice would need to be created if needed.',
        },
        paymentProofStatus: {
            pending: 'Pending',
            approved: 'Approved',
            declined: 'Declined',
        },
        paymentProofsCard: {
            title: 'Payment proofs',
            submittedByPrefix: 'Submitted by ',
            teamMemberCashSuffix: ' (team member, cash)',
            unknownSubmitter: 'unknown',
            onDatePrefix: ' on ',
            referencePrefix: 'Reference: ',
            declinedPrefix: 'Declined: ',
            validate: 'Validate',
            decline: 'Decline',
            declineTitle: 'Decline this payment proof?',
            declineDescription:
                'The invoice goes back to its previous status and the customer is notified with your reason.',
            declineReasonPlaceholder:
                "e.g. Amount doesn't match the invoice total",
            photoAlt: 'Payment proof',
        },
        recordPaymentDialog: {
            trigger: 'Record a payment',
            title: 'Record a payment',
            remainingBalancePrefix: 'Remaining balance due: ',
            amountLabel: 'Amount',
            paymentMethodLabel: 'Payment method',
            paymentDateLabel: 'Payment date',
            referenceLabel: 'Reference',
            noteLabel: 'Note',
            recordButton: 'Record',
        },
        paymentsIndex: {
            headTitle: 'Payments',
            title: 'Payments',
            description: 'History of recorded payments, across all invoices',
            customerPlaceholder: 'Customer',
            allCustomers: 'All customers',
            paymentMethodPlaceholder: 'Payment method',
            allMethods: 'All methods',
            colReference: 'Reference',
            colCustomer: 'Customer',
            colInvoice: 'Invoice',
            colDate: 'Date',
            colAmount: 'Amount',
            colMethod: 'Method',
            paymentCountSingular: 'payment',
            paymentCountPlural: 'payments',
            noPaymentsYet: 'No payments yet.',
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
