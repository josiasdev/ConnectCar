export interface Feedback {
  id: number;
  order_id: string;
  user_id: number | null;
  rating: number;
  tags: string[];
  comment: string;
  created_at: string;
}

export interface CreateFeedbackInput {
  order_id: string;
  user_id?: number | null;
  rating: number;
  tags: string[];
  comment?: string;
}
