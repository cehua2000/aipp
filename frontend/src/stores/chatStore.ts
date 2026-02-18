import { create } from 'zustand';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tokens?: number;
  createdAt: Date;
}

interface ChatState {
  conversationId: string | null;
  messages: Message[];
  model: string;
  isLoading: boolean;
  setConversationId: (id: string | null) => void;
  setModel: (model: string) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setLoading: (loading: boolean) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversationId: null,
  messages: [],
  model: 'gpt-4',
  isLoading: false,
  setConversationId: (id) => set({ conversationId: id }),
  setModel: (model) => set({ model }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
  setLoading: (loading) => set({ isLoading: loading }),
  clearMessages: () => set({ messages: [], conversationId: null }),
}));
