import DashboardController from './DashboardController';
import OrganizationCreationController from './OrganizationCreationController';
import NotificationController from './NotificationController';
import CashCollectionController from './CashCollectionController';
import PushSubscriptionController from './PushSubscriptionController';
import SubscriptionPlanSelectionController from './SubscriptionPlanSelectionController';
import InvitationAcceptanceController from './InvitationAcceptanceController';
import OrganizationController from './OrganizationController';
import OrganizationMemberController from './OrganizationMemberController';
import OrganizationInvitationController from './OrganizationInvitationController';
import CustomerController from './CustomerController';
import ServiceController from './ServiceController';
import ChecklistController from './ChecklistController';
import ContractController from './ContractController';
import AppointmentController from './AppointmentController';
import AppointmentInternalMessageController from './AppointmentInternalMessageController';
import AppointmentPhotoController from './AppointmentPhotoController';
import AppointmentReportController from './AppointmentReportController';
import AppointmentRequestController from './AppointmentRequestController';
import ConversationController from './ConversationController';
import InvoiceController from './InvoiceController';
import PaymentProofController from './PaymentProofController';
import PaymentController from './PaymentController';
import BillingController from './BillingController';
import PaddleWebhookController from './PaddleWebhookController';
import Settings from './Settings';
import Client from './Client';

const Controllers = {
    DashboardController: Object.assign(
        DashboardController,
        DashboardController,
    ),
    OrganizationCreationController: Object.assign(
        OrganizationCreationController,
        OrganizationCreationController,
    ),
    NotificationController: Object.assign(
        NotificationController,
        NotificationController,
    ),
    CashCollectionController: Object.assign(
        CashCollectionController,
        CashCollectionController,
    ),
    PushSubscriptionController: Object.assign(
        PushSubscriptionController,
        PushSubscriptionController,
    ),
    SubscriptionPlanSelectionController: Object.assign(
        SubscriptionPlanSelectionController,
        SubscriptionPlanSelectionController,
    ),
    InvitationAcceptanceController: Object.assign(
        InvitationAcceptanceController,
        InvitationAcceptanceController,
    ),
    OrganizationController: Object.assign(
        OrganizationController,
        OrganizationController,
    ),
    OrganizationMemberController: Object.assign(
        OrganizationMemberController,
        OrganizationMemberController,
    ),
    OrganizationInvitationController: Object.assign(
        OrganizationInvitationController,
        OrganizationInvitationController,
    ),
    CustomerController: Object.assign(CustomerController, CustomerController),
    ServiceController: Object.assign(ServiceController, ServiceController),
    ChecklistController: Object.assign(
        ChecklistController,
        ChecklistController,
    ),
    ContractController: Object.assign(ContractController, ContractController),
    AppointmentController: Object.assign(
        AppointmentController,
        AppointmentController,
    ),
    AppointmentInternalMessageController: Object.assign(
        AppointmentInternalMessageController,
        AppointmentInternalMessageController,
    ),
    AppointmentPhotoController: Object.assign(
        AppointmentPhotoController,
        AppointmentPhotoController,
    ),
    AppointmentReportController: Object.assign(
        AppointmentReportController,
        AppointmentReportController,
    ),
    AppointmentRequestController: Object.assign(
        AppointmentRequestController,
        AppointmentRequestController,
    ),
    ConversationController: Object.assign(
        ConversationController,
        ConversationController,
    ),
    InvoiceController: Object.assign(InvoiceController, InvoiceController),
    PaymentProofController: Object.assign(
        PaymentProofController,
        PaymentProofController,
    ),
    PaymentController: Object.assign(PaymentController, PaymentController),
    BillingController: Object.assign(BillingController, BillingController),
    PaddleWebhookController: Object.assign(
        PaddleWebhookController,
        PaddleWebhookController,
    ),
    Settings: Object.assign(Settings, Settings),
    Client: Object.assign(Client, Client),
};

export default Controllers;
