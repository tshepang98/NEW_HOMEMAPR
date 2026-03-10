import { create } from "zustand";

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id:      string;
  message: string;
  type:    ToastType;
}

export type ModalKey = "advertiser" | "propertyDetail" | "leadForm" | string;

interface UiState {
  toasts:          Toast[];
  addToast:        (message: string, type?: ToastType, durationMs?: number) => void;
  removeToast:     (id: string) => void;
  activeModal:     ModalKey | null;
  modalData:       unknown;
  openModal:       (key: ModalKey, data?: unknown) => void;
  closeModal:      () => void;
  globalLoading:   boolean;
  setGlobalLoading:(v: boolean) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  toasts: [],

  addToast: (message, type = "info", durationMs = 4000) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    if (durationMs > 0) {
      setTimeout(
        () => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
        durationMs
      );
    }
  },

  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  activeModal: null,
  modalData:   null,
  openModal:   (key, data = null) => set({ activeModal: key, modalData: data }),
  closeModal:  ()                 => set({ activeModal: null, modalData: null }),

  globalLoading:    false,
  setGlobalLoading: (v) => set({ globalLoading: v }),
}));