export interface ChatMessage {
  id: number;
  order_id: string;
  sender_name: string;
  sender_role: 'driver' | 'client';
  message: string;
  created_at: string;
}

export interface CreateChatMessageInput {
  order_id: string;
  sender_name: string;
  sender_role: 'driver' | 'client';
  message: string;
}
