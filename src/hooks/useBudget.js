import { useFinance } from '../context/FinanceContext';

export const useBudget = () => {
  const { budget, updateBudget } = useFinance();
  return { budget, updateBudget };
};
