import { Head } from '@inertiajs/react';
import { ChatThread } from '@/components/conversations/chat-thread';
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

const ROLE_LABELS: Record<Props['contact']['role'], string> = {
    owner: 'Owner',
    manager: 'Manager',
    employee: 'Team member',
};

export default function ClientConversationsShow({ contact, messages }: Props) {
    return (
        <>
            <Head title={contact.name} />

            <ChatThread
                backHref={index()}
                contactName={contact.name}
                contactSubtitle={ROLE_LABELS[contact.role]}
                mySenderType="customer"
                messages={messages}
                postUrl={store(contact.organization_member_id).url}
            />
        </>
    );
}
