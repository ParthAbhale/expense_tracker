import { useFinance } from '../context/FinanceContext';

export const useCurrency = () => {
  const { currency, setCurrency, formatCurrency, convertToBase, convertFromBase } = useFinance();
  return { currency, setCurrency, formatCurrency, convertToBase, convertFromBase };
};
