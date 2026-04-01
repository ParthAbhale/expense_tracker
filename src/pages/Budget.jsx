import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useBudget } from '../hooks/useBudget';
import { useTransactions } from '../hooks/useTransactions';
import { useCurrency } from '../hooks/useCurrency';
import './Budget.css';

const Budget = () => {
  const { budget, updateBudget } = useBudget();
  const { transactions } = useTransactions();
  const { formatCurrency, convertFromBase, convertToBase } = useCurrency();

  const [newBudget, setNewBudget] = useState(() => 
    budget.monthlyBudget ? Number(convertFromBase(budget.monthlyBudget).toFixed(2)) : ''
  );

  const handleUpdate = (e) => {
    e.preventDefault();
    if (newBudget <= 0) {
      toast.error('Please enter a valid budget amount');
      return;
    }
    updateBudget(convertToBase(Number(newBudget)));
    toast.success('Monthly budget updated successfully!');
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const thisMonthExpenses = transactions
    .filter(t => t.type === 'expense')
    .filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const remaining = budget.monthlyBudget - thisMonthExpenses;
  const percentUsed = Math.min((thisMonthExpenses / budget.monthlyBudget) * 100, 100);

  let progressClass = 'progress-primary';
  if (percentUsed > 75) progressClass = 'progress-warning';
  if (percentUsed > 90) progressClass = 'progress-danger';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="budget-page flex-col gap-4">
      <div className="pb-2 budget-header">
        <h2>Budget Tracking</h2>
      </div>

      <div className="grid budget-grid">
        
        <div className="glass-panel budget-card">
          <h3>Configure Monthly Budget</h3>
          <p className="text-muted budget-subtitle">Set your target spending limit for the current month.</p>
          
          <form onSubmit={handleUpdate} className="flex gap-2">
            <input 
              type="number" 
              className="form-input budget-input" 
              placeholder="Enter amount" 
              value={newBudget}
              onChange={e => setNewBudget(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Update</button>
          </form>
        </div>

        <div className="glass-panel budget-card">
          <h3>Budget Overview</h3>
          <p className="text-muted budget-subtitle">Current Month Limit: {formatCurrency(budget.monthlyBudget)}</p>

          <div className="flex-col gap-2 budget-overview-container">
            <div className="flex justify-between">
              <span className="text-muted">Total Spent</span>
              <span className="fw-600">{formatCurrency(thisMonthExpenses)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Remaining</span>
              <span className={remaining < 0 ? 'fw-600 text-danger' : 'fw-600 text-success'}>
                {formatCurrency(remaining)}
              </span>
            </div>
          </div>

          <div className="budget-progress-bg">
            <motion.div 
              initial={{ width: 0 }} 
              animate={{ width: `${percentUsed}%` }} 
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className={`budget-progress-bar ${progressClass}`}
            />
          </div>
          <div className="flex justify-between budget-footer">
            <span className="text-muted">{percentUsed.toFixed(1)}% Used</span>
            {percentUsed >= 100 && <span className="text-danger">Over Budget!</span>}
          </div>

        </div>

      </div>
    </motion.div>
  );
};

export default Budget;
