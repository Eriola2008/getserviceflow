import { Head } from '@inertiajs/react';
import { ChatThread } from '@/components/conversations/chat-thread';
import { useAppLanguage } from '@/lib/app-i18n';
import { index } from '@/routes/client/conversations';
import { store } from '@/routes/client/conversations/messages';
import type { ConversationMessage } from '@/types';

type Props = {
    contact: {
        organization_member_id: number;
        name: string;
        role: 'owner' | 'manager' | 'employee';
    };
    messages: ConversationMessage[];
};

export default function ClientConversationsShow({ contact, messages }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.conversations;
    const roleLabels: Record<Props['contact']['role'], string> = {
        owner: t.owner,
        manager: t.manager,
        employee: t.teamMember,
    };

    return (
        <>
            <Head title={contact.name} />

            <ChatThread
                backHref={index()}
                contactName={contact.name}
                contactSubtitle={roleLabels[contact.role]}
                mySenderType="customer"
                messages={messages}
                postUrl={store(contact.organization_member_id).url}
            />
        </>
    );
}
