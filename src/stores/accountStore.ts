import { create } from 'zustand';

type Transaction = {
  id: string;
  amount: number;
  to: string;
  date: string;
  status: 'pending' | 'completed' | 'failed';
};

type AccountState = {
  balance: number;
  transactions: Transaction[];
  transfer: (amount: number, to: string) => Promise<void>;
  reset: () => void;
};

export const useAccountStore = create<AccountState>((set) => ({
  balance: 10000,
  transactions: [],

  transfer: async (amount, to) => {
    const newTransaction = {
      id: Math.random().toString(36).substr(2, 9),
      amount,
      to,
      date: new Date().toISOString(),
      status: 'pending' as const,
    };
    
    // Optimistic update
    set((state) => ({
      balance: state.balance - amount,
      transactions: [...state.transactions, newTransaction]
    }));
    
    try {
      // API simülasyonu (200ms gecikmeli)
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Hata simülasyonu (1000 TL üzeri transferler)
      if (amount > 1000) throw new Error('Transfer limiti aşıldı');
      
      // Başarılı güncelleme
      set((state) => ({
        transactions: state.transactions.map(t => 
          t.id === newTransaction.id ? {...t, status: 'completed'} : t
        )
      }));
    } catch (error) {
      // Hata durumunda geri alma
      set((state) => ({
        balance: state.balance + amount,
        transactions: state.transactions.map(t => 
          t.id === newTransaction.id ? {...t, status: 'failed'} : t
        )
      }));
    }
  },
  
  reset: () => set({
    balance: 10000,
    transactions: []
  })
}));