import { Head, usePoll } from '@inertiajs/react';
import { ContactList } from '@/components/conversations/contact-list';
import { Card, CardContent } from '@/components/ui/card';
import { show } from '@/routes/client/conversations';
import type { ClientConversationContact } from '@/types';

type Props = {
    contacts: ClientConversationContact[];
};

const ROLE_LABELS: Record<ClientConversationContact['role'], string> = {
    owner: 'Owner',
    manager: 'Manager',
    employee: 'Team member',
};

export default function ClientConversationsIndex({ contacts }: Props) {
    usePoll(10000, { only: ['contacts'] });

    return (
        <>
            <Head title="Chat" />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Chat
                </h1>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardContent className="px-0">
                        <ContactList
                            contacts={contacts.map((contact) => ({
                                ...contact,
                                id: contact.organization_member_id,
                                name: `${contact.name} · ${ROLE_LABELS[contact.role]}`,
                                href: show(contact.organization_member_id),
                            }))}
                            emptyMessage="No one to chat with yet."
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
