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

export function InviteCollaboratorDialog() {
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState('employee');

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button data-test="invite-collaborator-button">
                    <UserPlus />
                    Inviter un membre
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Inviter un membre de l'équipe</DialogTitle>
                    <DialogDescription>
                        Un véritable e-mail d'invitation est envoyé à cette adresse. Le lien
                        expire automatiquement après quelques jours.
                    </DialogDescription>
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
                                    Adresse e-mail
                                </Label>
                                <Input
                                    id="invite-email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    placeholder="collegue@exemple.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="invite-role">Rôle</Label>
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
                                            Manager
                                        </SelectItem>
                                        <SelectItem value="employee">
                                            Employé
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.role} />
                            </div>

                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary" type="button">
                                        Annuler
                                    </Button>
                                </DialogClose>
                                <Button
                                    disabled={processing}
                                    data-test="send-invitation-button"
                                >
                                    {processing && <Spinner />}
                                    Envoyer l'invitation
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
