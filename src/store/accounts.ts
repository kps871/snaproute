// Stub — full implementation in Phase 2
import { create } from 'zustand';
import { ConnectedAccount } from '../types/cloud';

interface AccountsState {
  accounts: ConnectedAccount[];
}

export const useAccountsStore = create<AccountsState>()(() => ({
  accounts: [],
}));
