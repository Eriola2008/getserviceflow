import ClientAuthController from './ClientAuthController';
import ClientSelfRegistrationController from './ClientSelfRegistrationController';
import ClientInvitationController from './ClientInvitationController';
import ClientDashboardController from './ClientDashboardController';
import ClientAppointmentController from './ClientAppointmentController';
import ClientAppointmentRequestController from './ClientAppointmentRequestController';
import ClientContractController from './ClientContractController';
import ClientInvoiceController from './ClientInvoiceController';
import ClientPaymentProofController from './ClientPaymentProofController';
import ClientMessagesController from './ClientMessagesController';
import ClientConversationController from './ClientConversationController';
import ClientProfileController from './ClientProfileController';
import ClientNotificationController from './ClientNotificationController';
import ClientPushSubscriptionController from './ClientPushSubscriptionController';

const Client = {
    ClientAuthController: Object.assign(
        ClientAuthController,
        ClientAuthController,
    ),
    ClientSelfRegistrationController: Object.assign(
        ClientSelfRegistrationController,
        ClientSelfRegistrationController,
    ),
    ClientInvitationController: Object.assign(
        ClientInvitationController,
        ClientInvitationController,
    ),
    ClientDashboardController: Object.assign(
        ClientDashboardController,
        ClientDashboardController,
    ),
    ClientAppointmentController: Object.assign(
        ClientAppointmentController,
        ClientAppointmentController,
    ),
    ClientAppointmentRequestController: Object.assign(
        ClientAppointmentRequestController,
        ClientAppointmentRequestController,
    ),
    ClientContractController: Object.assign(
        ClientContractController,
        ClientContractController,
    ),
    ClientInvoiceController: Object.assign(
        ClientInvoiceController,
        ClientInvoiceController,
    ),
    ClientPaymentProofController: Object.assign(
        ClientPaymentProofController,
        ClientPaymentProofController,
    ),
    ClientMessagesController: Object.assign(
        ClientMessagesController,
        ClientMessagesController,
    ),
    ClientConversationController: Object.assign(
        ClientConversationController,
        ClientConversationController,
    ),
    ClientProfileController: Object.assign(
        ClientProfileController,
        ClientProfileController,
    ),
    ClientNotificationController: Object.assign(
        ClientNotificationController,
        ClientNotificationController,
    ),
    ClientPushSubscriptionController: Object.assign(
        ClientPushSubscriptionController,
        ClientPushSubscriptionController,
    ),
};

export default Client;
