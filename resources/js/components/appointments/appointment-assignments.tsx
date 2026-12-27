import { router } from '@inertiajs/react';
import { UserMinus, UserPlus } from 'lucide-react';
import { useState } from 'react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useAppLanguage } from '@/lib/app-i18n';
import type { Appointment, AppointmentMemberOption } from '@/types';

type Props = {
    appointment: Appointment;
    members: AppointmentMemberOption[];
};

export function AppointmentAssignments({ appointment, members }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.appointmentAssignments;
    const [selected, setSelected] = useState('');
    const [assigning, setAssigning] = useState(false);
    const [removingId, setRemovingId] = useState<number | null>(null);

    const assignedMembers = appointment.assigned_members ?? [];
    const availableMembers = members.filter(
        (member) =>
            !assignedMembers.some((assigned) => assigned.id === member.id),
    );

    function assign() {
        if (!selected) {
            return;
        }

        setAssigning(true);

        router.post(
            AppointmentController.assign.url(appointment.id),
            { organization_member_id: selected },
            {
                preserveScroll: true,
                onFinish: () => {
                    setAssigning(false);
                    setSelected('');
                },
            },
        );
    }

    function unassign(assignmentId: number) {
        setRemovingId(assignmentId);

        router.delete(
            AppointmentController.unassign.url({
                appointment: appointment.id,
                assignment: assignmentId,
            }),
            {
                preserveScroll: true,
                onFinish: () => setRemovingId(null),
            },
        );
    }

    return (
        <div className="space-y-4">
            {assignedMembers.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    {t.noneAssignedYet}
                </p>
            )}

            {assignedMembers.length > 0 && (
                <ul className="divide-y rounded-md border">
                    {assignedMembers.map((member) => (
                        <li
                            key={member.id}
                            className="flex items-center justify-between px-4 py-2"
                        >
                            <span className="text-sm font-medium">
                                {member.user.name}
                            </span>
                            {appointment.can.assign && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={removingId === member.id}
                                    onClick={() => unassign(member.id)}
                                    data-test={`unassign-${appointment.id}-${member.id}`}
                                >
                                    {removingId === member.id ? (
                                        <Spinner />
                                    ) : (
                                        <UserMinus />
                                    )}
                                    <span className="sr-only">{t.remove}</span>
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {appointment.can.assign && availableMembers.length > 0 && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Select value={selected} onValueChange={setSelected}>
                        <SelectTrigger className="w-full sm:w-64">
                            <SelectValue placeholder={t.assignTeamMember} />
                        </SelectTrigger>
                        <SelectContent>
                            {availableMembers.map((member) => (
                                <SelectItem
                                    key={member.id}
                                    value={String(member.id)}
                                >
                                    {member.user.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={!selected || assigning}
                        onClick={assign}
                    >
                        {assigning ? <Spinner /> : <UserPlus />}
                        {t.assign}
                    </Button>
                </div>
            )}
        </div>
    );
}
