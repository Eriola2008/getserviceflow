import { Head } from '@inertiajs/react';
import { ChatThread } from '@/components/conversations/chat-thread';
import { index } from '@/routes/conversations';
import { store } from '@/routes/conversations/messages';
import type { ConversationMessage } from '@/types';

type Props = {
    contact: { customer_id: number; name: string };
    messages: ConversationMessage[];
};

export default function ConversationsShow({ contact, messages }: Props) {
    return (
        <>
            <Head title={contact.name} />

            <ChatThread
                backHref={index()}
                contactName={contact.name}
                mySenderType="staff"
                messages={messages}
                postUrl={store(contact.customer_id).url}
            />
        </>
    );
}

ConversationsShow.layout = {
    breadcrumbs: [{ title: 'Chat', href: index() }],
};
