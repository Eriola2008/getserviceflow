import { Head, Link } from '@inertiajs/react';
import { Calendar, FileText, Receipt } from 'lucide-react';
import Heading from '@/components/heading';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgDateTime } from '@/lib/datetime';
import appointments from '@/routes/client/appointments';
import contracts from '@/routes/client/contracts';
import invoices from '@/routes/client/invoices';

type Props = {
    customer: { name: string; email: string | null };
    upcomingAppointmentsCount: number;
    activeContractsCount: number;
    unpaidInvoicesCount: number;
    nextAppointment: {
        id: number;
        title: string;
        scheduled_start_at: string;
        status: string;
    } | null;
};

export default function ClientDashboard({
    customer,
    upcomingAppointmentsCount,
    activeContractsCount,
    unpaidInvoicesCount,
    nextAppointment,
}: Props) {
    const timezone = useOrganizationTimezone();

    return (
        <>
            <Head title="Dashboard" />

            <div className="space-y-6">
                <Heading
                    title={`Welcome, ${customer.name}`}
                    description="Track your appointments, contracts and invoices here."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Link href={appointments.index()}>
                        <Card className="transition-colors hover:bg-accent/50">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Upcoming appointments
                                </CardTitle>
                                <Calendar className="size-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-semibold">
                                    {upcomingAppointmentsCount}
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href={contracts.index()}>
                        <Card className="transition-colors hover:bg-accent/50">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Active contracts
                                </CardTitle>
                                <FileText className="size-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-semibold">
                                    {activeContractsCount}
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href={invoices.index()}>
                        <Card className="transition-colors hover:bg-accent/50">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Unpaid invoices
                                </CardTitle>
                                <Receipt className="size-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-semibold">
                                    {unpaidInvoicesCount}
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {nextAppointment && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Next appointment</CardTitle>
                            <CardDescription>
                                {formatOrgDateTime(nextAppointment.scheduled_start_at, timezone)}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="font-medium">{nextAppointment.title}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}
