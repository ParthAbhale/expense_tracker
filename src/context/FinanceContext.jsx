import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const FinanceContext = createContext();

export const useFinance = () => useContext(FinanceContext);

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('finance_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [budget, setBudget] = useState(() => {
    const saved = localStorage.getItem('finance_budget');
    return saved ? JSON.parse(saved) : { monthlyBudget: 50000 };
  });

  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('finance_currency') || 'INR';
  });
  
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });

  useEffect(() => {
    localStorage.setItem('finance_currency', currency);
  }, [currency]);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await axios.get('https://open.er-api.com/v6/latest/INR');
        if (res.data && res.data.rates) {
          setExchangeRates(res.data.rates);
        }
      } catch (err) {
        console.error("Failed to fetch exchange rates", err);
      }
    };
    fetchRates();
  }, []);

  const convertToBase = useCallback((amount) => {
    const rate = exchangeRates[currency] || 1;
    return Number(amount) / rate;
  }, [currency, exchangeRates]);

  const convertFromBase = useCallback((amount) => {
    const rate = exchangeRates[currency] || 1;
    return Number(amount) * rate;
  }, [currency, exchangeRates]);

  const formatCurrency = useCallback((amount) => {
    const converted = convertFromBase(amount);
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(converted);
  }, [currency, convertFromBase]);

  useEffect(() => {
    localStorage.setItem('finance_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('finance_budget', JSON.stringify(budget));
  }, [budget]);

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: uuidv4(),
      date: new Date(transaction.date).toISOString()
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (id, updatedData) => {
    setTransactions(prev => prev.map(t =>(t.id === id ? { ...t, ...updatedData } : t)));
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const updateBudget = (newBudgetAmount) => {
    setBudget({ monthlyBudget: newBudgetAmount });
  };

  const value = {
    transactions,
    budget,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateBudget,
    currency,
    setCurrency,
    formatCurrency,
    convertToBase,
    convertFromBase
  };

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  );
};
