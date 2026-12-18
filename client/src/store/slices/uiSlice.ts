import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export type ModalId = 'contact';
export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
}

export interface UiState {
  mobileMenuOpen: boolean;
  modal: ModalId | null;
  toasts: Toast[];
}

const initialState: UiState = { mobileMenuOpen: false, modal: null, toasts: [] };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleMobileMenu(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    closeMobileMenu(state) {
      state.mobileMenuOpen = false;
    },
    openModal(state, action: PayloadAction<ModalId>) {
      state.modal = action.payload;
    },
    closeModal(state) {
      state.modal = null;
    },
    pushToast: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts.push(action.payload);
      },
      prepare(toast: Omit<Toast, 'id'>) {
        return { payload: { ...toast, id: nanoid() } };
      },
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleMobileMenu, closeMobileMenu, openModal, closeModal, pushToast, dismissToast } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
