import { Form } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import OrganizationInvitationController from '@/actions/App/Http/Controllers/OrganizationInvitationController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useAppLanguage } from '@/lib/app-i18n';

export function InviteCollaboratorDialog() {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState('employee');
    const { strings } = useAppLanguage();
    const t = strings.inviteCollaboratorDialog;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button data-test="invite-collaborator-button">
                    <UserPlus />
                    {t.inviteButton}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t.title}</DialogTitle>
                    <DialogDescription>{t.description}</DialogDescription>
                </DialogHeader>

                <Form
                    {...OrganizationInvitationController.store.form()}
                    resetOnSuccess
                    onSuccess={() => setOpen(false)}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="invite-email">
                                    {t.emailAddress}
                                </Label>
                                <Input
                                    id="invite-email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    placeholder="colleague@example.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="invite-role">{t.role}</Label>
                                <Select
                                    name="role"
                                    value={role}
                                    onValueChange={setRole}
                                >
                                    <SelectTrigger
                                        id="invite-role"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manager">
                                            {strings.organizationRoles.manager}
                                        </SelectItem>
                                        <SelectItem value="employee">
                                            {strings.organizationRoles.employee}
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.role} />
                            </div>

                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        {t.cancel}
                                    </Button>
                                </DialogClose>
                                <Button
                                    disabled={processing}
                                    data-test="send-invitation-button"
                                >
                                    {processing && <Spinner />}
                                    {t.sendInvitation}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
