import ClientAuthController from './ClientAuthController'
import ClientInvitationController from './ClientInvitationController'
import ClientDashboardController from './ClientDashboardController'
import ClientAppointmentController from './ClientAppointmentController'
import ClientContractController from './ClientContractController'
import ClientInvoiceController from './ClientInvoiceController'

const Client = {
    ClientAuthController: Object.assign(ClientAuthController, ClientAuthController),
    ClientInvitationController: Object.assign(ClientInvitationController, ClientInvitationController),
    ClientDashboardController: Object.assign(ClientDashboardController, ClientDashboardController),
    ClientAppointmentController: Object.assign(ClientAppointmentController, ClientAppointmentController),
    ClientContractController: Object.assign(ClientContractController, ClientContractController),
    ClientInvoiceController: Object.assign(ClientInvoiceController, ClientInvoiceController),
}

export default Client