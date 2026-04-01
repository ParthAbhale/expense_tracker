import { useFinance } from '../context/FinanceContext';

export const useTransactions = () => {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useFinance();
  return { transactions, addTransaction, updateTransaction, deleteTransaction };
};
