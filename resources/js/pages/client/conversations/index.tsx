import { Head, usePoll } from '@inertiajs/react';
import { ContactList } from '@/components/conversations/contact-list';
import { Card, CardContent } from '@/components/ui/card';
import { useAppLanguage } from '@/lib/app-i18n';
import { show } from '@/routes/client/conversations';
import type { ClientConversationContact } from '@/types';

type Props = {
    contacts: ClientConversationContact[];
};

export default function ClientConversationsIndex({ contacts }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.conversations;
    const roleLabels: Record<ClientConversationContact['role'], string> = {
        owner: t.owner,
        manager: t.manager,
        employee: t.teamMember,
    };
    usePoll(10000, { only: ['contacts'] });

    return (
        <>
            <Head title={t.chatTitle} />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {t.chatTitle}
                </h1>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardContent className="px-0">
                        <ContactList
                            contacts={contacts.map((contact) => ({
                                ...contact,
                                id: contact.organization_member_id,
                                name: `${contact.name} · ${roleLabels[contact.role]}`,
                                href: show(contact.organization_member_id),
                            }))}
                            emptyMessage={t.noOneToChatWith}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
