import { create } from 'zustand';

type Toast = {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
};

interface UIState {
  isSidebarOpen: boolean;
  activeTab: string;
  revealSensitiveData: boolean;
  toasts: Toast[];
  toggleSidebar: () => void;
  setActiveTab: (tab: string) => void;
  setRevealSensitiveData: (reveal: boolean) => void;
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

export const useStore = create<UIState>((set, get) => ({
  isSidebarOpen: true,
  activeTab: 'dashboard',
  revealSensitiveData: false,
  toasts: [],
  toggleSidebar: () => set(s => ({ isSidebarOpen: !s.isSidebarOpen })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setRevealSensitiveData: (reveal) => set({ revealSensitiveData: reveal }),
  addToast: (message, type = 'info') => {
    const id = Math.random().toString(36).slice(2);
    set(s => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => get().removeToast(id), 3500);
  },
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}));
