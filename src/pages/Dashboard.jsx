import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiStar, FiPieChart } from 'react-icons/fi';
import { useTransactions } from '../hooks/useTransactions';
import { useCurrency } from '../hooks/useCurrency';
import { useBudget } from '../hooks/useBudget';
import { calculateDashboardMetrics } from '../utils/calculations';
import './Dashboard.css';

const Dashboard = () => {
  const { transactions } = useTransactions();
  const { currency, setCurrency, formatCurrency } = useCurrency();
  const { budget } = useBudget();

  const { totalIncome, totalExpenses, netBalance, topCategory, remainingBudget, budgetPercentUsed } = calculateDashboardMetrics(transactions, budget?.monthlyBudget || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="dashboard-page flex-col gap-4"
    >
      <div className="flex justify-between items-center pb-2 dashboard-header">
        <h2>Dashboard Overview</h2>

        <div className="currency-selector flex items-center gap-2">
          <label className="text-muted text-sm">Currency:</label>
          <select
            className="form-select currency-select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>

      <div className="metrics-grid dashboard-metrics-grid">

        <div className="glass-panel metric-card">
          <div className="flex justify-between items-center metric-header">
            <h4 className="text-muted">Net Balance</h4>
            <div className="metric-icon icon-primary">
              <FiDollarSign size={24} />
            </div>
          </div>
          <h2 className="metric-value">{formatCurrency(netBalance)}</h2>
        </div>

        <div className="glass-panel metric-card">
          <div className="flex justify-between items-center metric-header">
            <h4 className="text-muted">Total Income</h4>
            <div className="metric-icon icon-success">
              <FiTrendingUp size={24} />
            </div>
          </div>
          <h2 className="text-success metric-value">+{formatCurrency(totalIncome)}</h2>
        </div>

        <div className="glass-panel metric-card">
          <div className="flex justify-between items-center metric-header">
            <h4 className="text-muted">Total Expenses</h4>
            <div className="metric-icon icon-danger">
              <FiTrendingDown size={24} />
            </div>
          </div>
          <h2 className="text-danger metric-value">-{formatCurrency(totalExpenses)}</h2>
        </div>

        <div className="glass-panel metric-card">
          <div className="flex justify-between items-center metric-header">
            <h4 className="text-muted">Top Spending</h4>
            <div className="metric-icon icon-warning">
              <FiStar size={24} />
            </div>
          </div>
          <h2 className="metric-value-sm">{topCategory}</h2>
        </div>



      </div>

      <div className="recent-transactions glass-panel dashboard-recent">
        <h3>Recent Activity</h3>
        {transactions.length === 0 ? (
          <p className="text-muted mt-4">No recent transactions found. Add some to get started!</p>
        ) : (
          <ul className="activity-list">
            {transactions.slice(0, 5).map(t => (
              <li key={t.id} className="flex justify-between items-center activity-item">
                <div>
                  <h4 className="activity-title">{t.title}</h4>
                  <small className="text-muted">{t.category} • {new Date(t.date).toLocaleDateString()}</small>
                  {t.recurring && <span className="badge-recurring">Recurring</span>}
                </div>
                <div className={t.type === 'income' ? 'text-success fw-600' : 'text-danger fw-600'}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

    </motion.div>
  );
};
export default Dashboard;
