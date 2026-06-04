import { create } from 'zustand';

interface ChatState {
  selectedTicketId: string | null;
  setSelectedTicketId: (id: string) => void;
  showChat: boolean;
  setShowChat: (show: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  selectedTicketId: null,
  setSelectedTicketId: (id: string) => set(() => ({ selectedTicketId: id })),
  showChat: false,
  setShowChat: (show: boolean) => set(() => ({ showChat: show })),
}));