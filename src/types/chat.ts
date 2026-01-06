export interface Message {
  id: string;
  nickname: string;
  content: string;
  created_at: string;
}

export interface ChatUser {
  nickname: string;
  joinedAt: number;
}
