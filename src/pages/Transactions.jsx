import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiSearch, FiEdit2 } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useTransactions } from '../hooks/useTransactions';
import { useCurrency } from '../hooks/useCurrency';
import './Transactions.css';

const CATEGORIES = ['All', 'Food', 'Travel', 'Rent', 'Shopping', 'Entertainment', 'Health', 'Utilities', 'Subscriptions', 'Salary', 'Other'];

const Transactions = () => {
  const { transactions, deleteTransaction } = useTransactions();
  const { formatCurrency } = useCurrency();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');

  const handleDelete = (id) => {
    if(window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
    }
  };

  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(q) || (t.notes && t.notes.toLowerCase().includes(q)));
    }

    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }

    if (filterCategory !== 'All') {
      result = result.filter(t => t.category === filterCategory);
    }

    result.sort((a, b) => {
      if (sortBy === 'date_desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return 0;
    });

    return result;
  }, [transactions, search, filterType, filterCategory, sortBy]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="transactions-page flex-col gap-4">
      
      <div className="flex justify-between items-center pb-2 transactions-header">
        <h2>Transactions</h2>
        <div className="search-bar flex items-center gap-2 search-bar-container">
          <FiSearch className="text-muted" />
          <input 
            type="text" 
            placeholder="Search title, notes..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="filters-row flex">
        <select className="form-select filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        
        <select className="form-select filter-select" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>

        <select className="form-select sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="amount_desc">Highest Amount</option>
          <option value="amount_asc">Lowest Amount</option>
        </select>
      </div>

      <div className="transactions-list-container">
        {filteredAndSortedTransactions.length === 0 ? (
          <div className="glass-panel empty-state">
            <h3>No transactions found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="flex-col transactions-stack">
            <AnimatePresence>
              {filteredAndSortedTransactions.map((t) => (
                <motion.div 
                  key={t.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="transaction-card glass-panel flex justify-between items-center" 
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="transaction-title">{t.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <span className="category-badge">{t.category}</span>
                      <span>•</span>
                      <span>{new Date(t.date).toLocaleDateString()}</span>
                      {t.recurring && (
                        <>
                          <span>•</span>
                          <span className="recurring-text">Recurring</span>
                        </>
                      )}
                    </div>
                    {t.notes && <p className="transaction-notes">{t.notes}</p>}
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <h3 className={t.type === 'income' ? 'transaction-amount-income' : 'transaction-amount-expense'}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </h3>
                    <div className="flex gap-2 action-buttons">
                      <button onClick={() => navigate(`/transactions/new?id=${t.id}`)} className="btn btn-primary btn-icon btn-edit" title="Edit Transaction">
                        <FiEdit2 />
                      </button>
                      <button onClick={() => handleDelete(t.id)} className="btn btn-danger btn-icon btn-delete" title="Delete Transaction">
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

    </motion.div>
  );
};

export default Transactions;
