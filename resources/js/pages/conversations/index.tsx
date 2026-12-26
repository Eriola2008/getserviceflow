import { Head, usePoll } from '@inertiajs/react';
import { ContactList } from '@/components/conversations/contact-list';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import { index, show } from '@/routes/conversations';
import type { StaffConversationContact } from '@/types';

type Props = {
    contacts: StaffConversationContact[];
};

export default function ConversationsIndex({ contacts }: Props) {
    usePoll(10000, { only: ['contacts'] });

    return (
        <>
            <Head title="Chat" />

            <div className="space-y-6">
                <Heading
                    title="Chat"
                    description="Direct messages with your customers"
                />

                <Card>
                    <CardContent className="px-0">
                        <ContactList
                            contacts={contacts.map((contact) => ({
                                ...contact,
                                id: contact.customer_id,
                                href: show(contact.customer_id),
                            }))}
                            emptyMessage="No customers to chat with yet."
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

ConversationsIndex.layout = {
    breadcrumbs: [{ title: 'Chat', href: index() }],
};
