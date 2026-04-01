import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTransactions } from '../hooks/useTransactions';
import { useCurrency } from '../hooks/useCurrency';
import './Analytics.css';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

const CustomTooltip = ({ active, payload, label }) => {
  const { currency } = useCurrency();
  
  const formatTooltipValue = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  if (active && payload && payload.length) {
    return (
      <div className="analytics-tooltip">
        <p className="tooltip-title">{label || payload[0].name}</p>
        {payload.map((entry, index) => (
          <p key={index} className="tooltip-entry" style={{ color: entry.color || '#fff' }}>
            {entry.name}: {formatTooltipValue(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  const { transactions } = useTransactions();
  const { convertFromBase } = useCurrency();

  const pieData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {});
    
    return Object.keys(grouped).map(key => ({
      name: key,
      value: convertFromBase(grouped[key])
    })).sort((a,b) => b.value - a.value);
  }, [transactions, convertFromBase]);

  const lineData = useMemo(() => {
    const months = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.toLocaleString('default', { month: 'short' });
      months[m] = { name: m, spent: 0 };
    }

    transactions.filter(t => t.type === 'expense').forEach(t => {
      const m = new Date(t.date).toLocaleString('default', { month: 'short' });
      if (months[m]) {
        months[m].spent += Number(t.amount);
      }
    });

    return Object.values(months).map(m => ({
      ...m,
      spent: convertFromBase(m.spent)
    }));
  }, [transactions, convertFromBase]);

  const barData = useMemo(() => {
    const months = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.toLocaleString('default', { month: 'short' });
      months[m] = { name: m, income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      const m = new Date(t.date).toLocaleString('default', { month: 'short' });
      if (months[m]) {
        if (t.type === 'income') months[m].income += Number(t.amount);
        else months[m].expense += Number(t.amount);
      }
    });

    return Object.values(months).map(m => ({
      ...m,
      income: convertFromBase(m.income),
      expense: convertFromBase(m.expense)
    }));
  }, [transactions, convertFromBase]);



  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="analytics-page flex-col gap-4">
      <div className="pb-2 analytics-header">
        <h2>Financial Analytics</h2>
      </div>

      <div className="grid analytics-grid">
        
        <div className="glass-panel analytics-card">
          <h3 className="chart-title">Spending by Category</h3>
          {pieData.length === 0 ? (
            <div className="empty-chart-state text-muted">No expenses recorded</div>
          ) : (
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass-panel analytics-card">
          <h3 className="chart-title">Income vs Expense (6 Months)</h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} />
              <YAxis stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(0)}k` : val} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
              <Legend />
              <Bar dataKey="income" name="Income" fill="var(--success-color)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="var(--danger-color)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel analytics-card full-width">
          <h3 className="chart-title">Monthly Spending Trend</h3>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(0)}k` : val} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="spent" name="Spent" stroke="var(--warning-color)" strokeWidth={3} dot={{r: 4, fill: 'var(--warning-color)'}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>
    </motion.div>
  );
};

export default Analytics;
