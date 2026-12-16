import { Order, OrderPayload } from '../types/order';
import { User, UserRole } from '../types/user';
import { CreateFeedbackInput, Feedback } from '../types/feedback';
import { ChatMessage, CreateChatMessageInput } from '../types/chat';

const users: User[] = [];
const orders: Order[] = [];
const feedbacks: Feedback[] = [];
const messages: ChatMessage[] = [];
let nextUserId = 1;
let nextFeedbackId = 1;
let nextMessageId = 1;

export const initDatabase = async () => {
  // Web fallback: in-memory store (expo-sqlite wasm is not required on web)
};

export const addUser = async (
  name: string,
  email: string,
  password: string,
  role: UserRole = 'driver'
) => {
  const user: User = { id: nextUserId++, name, email, password, role, phone: '', address: '', vehicle: '' };
  users.push(user);
  return { lastInsertRowId: user.id, changes: 1 };
};

export const updateUserProfile = async (
  userId: number,
  data: { name: string; phone: string; address: string; vehicle?: string; role?: UserRole }
) => {
  const user = users.find((u) => u.id === userId);
  if (user) {
    user.name = data.name;
    user.phone = data.phone;
    user.address = data.address;
    user.vehicle = data.vehicle ?? '';
    user.role = data.role ?? user.role ?? 'driver';
  }
  return { changes: user ? 1 : 0 };
};

export const resetPasswordByEmail = async (email: string, newPassword: string) => {
  const user = users.find((u) => u.email === email);
  if (user) user.password = newPassword;
  return { changes: user ? 1 : 0 };
};

export const updateUserName = async (userId: number, newName: string) => {
  const user = users.find((u) => u.id === userId);
  if (user) user.name = newName;
  return { changes: user ? 1 : 0 };
};

export const updateUserPassword = async (userId: number, newPassword: string) => {
  const user = users.find((u) => u.id === userId);
  if (user) user.password = newPassword;
  return { changes: user ? 1 : 0 };
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  return users.find((u) => u.email === email) ?? null;
};

export const addOrder = async (
  orderId: string,
  payload: OrderPayload,
  scheduledFor: string
): Promise<Order> => {
  const order: Order = {
    id: orderId,
    payload,
    status: 'Pendente',
    scheduled_for: scheduledFor,
  };
  orders.unshift(order);
  return order;
};

export const getOrders = async (): Promise<Order[]> => {
  return [...orders];
};

export const getOrderById = async (orderId: string): Promise<Order | null> => {
  return orders.find((o) => o.id === orderId) ?? null;
};

export const updateOrderStatus = async (orderId: string, status: Order['status']) => {
  const order = orders.find((o) => o.id === orderId);
  if (order) order.status = status;
  return { changes: order ? 1 : 0 };
};

export const getActiveOrdersCount = async (): Promise<number> => {
  return orders.filter((o) => o.status === 'Pendente' || o.status === 'Em trânsito').length;
};

export const createFeedback = async (input: CreateFeedbackInput): Promise<Feedback> => {
  const feedback: Feedback = {
    id: nextFeedbackId++,
    order_id: input.order_id,
    user_id: input.user_id ?? null,
    rating: input.rating,
    tags: input.tags,
    comment: input.comment?.trim() ?? '',
    created_at: new Date().toISOString(),
  };
  feedbacks.push(feedback);
  return feedback;
};

export const getRatingSummary = async (): Promise<{ average: number; total: number }> => {
  if (feedbacks.length === 0) return { average: 0, total: 0 };
  const total = feedbacks.length;
  const average = feedbacks.reduce((sum, f) => sum + f.rating, 0) / total;
  return { average, total };
};

export const getFeedbackByOrderId = async (orderId: string): Promise<Feedback | null> => {
  return feedbacks.find((f) => f.order_id === orderId) ?? null;
};

export const getMessagesByOrderId = async (orderId: string): Promise<ChatMessage[]> => {
  return messages
    .filter((m) => m.order_id === orderId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
};

export const addMessage = async (input: CreateChatMessageInput): Promise<ChatMessage> => {
  const msg: ChatMessage = {
    id: nextMessageId++,
    order_id: input.order_id,
    sender_name: input.sender_name,
    sender_role: input.sender_role,
    message: input.message.trim(),
    created_at: new Date().toISOString(),
  };
  messages.push(msg);
  return msg;
};
