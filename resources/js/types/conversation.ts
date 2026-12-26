export type ConversationSenderType = 'customer' | 'staff';

export type ConversationMessage = {
    id: number;
    sender_type: ConversationSenderType;
    sender_name: string;
    body: string;
    created_at: string;
};

export type ConversationLastMessage = {
    sender_type: ConversationSenderType;
    body: string;
    created_at: string;
};

export type ConversationContact = {
    name: string;
    last_message: ConversationLastMessage | null;
    unread_count: number;
};

export type StaffConversationContact = ConversationContact & {
    customer_id: number;
};

export type ClientConversationContact = ConversationContact & {
    organization_member_id: number;
    role: 'owner' | 'manager' | 'employee';
};
