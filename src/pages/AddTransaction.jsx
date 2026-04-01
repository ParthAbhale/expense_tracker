import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTransactions } from '../hooks/useTransactions';
import { useCurrency } from '../hooks/useCurrency';
import './AddTransaction.css';

const schema = yup.object().shape({
  title: yup.string().required('Title is required').max(50),
  amount: yup.number().typeError('Amount must be a number').positive('Amount must be positive').required('Amount is required'),
  category: yup.string().required('Category is required'),
  date: yup.date().required('Date is required').typeError('Invalid date'),
  type: yup.string().oneOf(['income', 'expense']).required('Type is required'),
  notes: yup.string().max(200),
  recurring: yup.boolean()
});

const CATEGORIES = [
  'Food', 'Travel', 'Rent', 'Shopping',
  'Entertainment', 'Health', 'Utilities',
  'Subscriptions', 'Salary', 'Other'
];

const AddTransaction = () => {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const { transactions, addTransaction, updateTransaction } = useTransactions();
  const { convertToBase, convertFromBase } = useCurrency();
  const navigate = useNavigate();

  const editData = editId ? transactions.find(t => t.id === editId) : null;

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
    resolver: yupResolver(schema),
    defaultValues: editData ? {
      title: editData.title,
      amount: Number(convertFromBase(editData.amount).toFixed(2)),
      category: editData.category,
      date: editData.date.split('T')[0],
      type: editData.type,
      notes: editData.notes || '',
      recurring: editData.recurring || false
    } : {
      type: 'expense',
      date: new Date().toISOString().split('T')[0],
      recurring: false,
      notes: ''
    }
  });

  const typeWatch = watch('type');

  const onSubmit = (data) => {
    const submissionData = { ...data, amount: convertToBase(data.amount) };
    if (editId) {
      updateTransaction(editId, submissionData);
      toast.success('Transaction updated successfully!');
    } else {
      addTransaction(submissionData);
      toast.success('Transaction added successfully!');
    }
    reset();
    navigate('/transactions');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="add-transaction-page flex items-center justify-center add-tx-page"
    // style={{ width: "100vw" }}
    >
      <div className="glass-panel add-tx-card">
        <h2 className="add-tx-title">{editId ? 'Edit Transaction' : 'Add New Transaction'}</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-col gap-4">

          <div className="form-group flex type-selector">
            <label className="flex items-center gap-2 type-label">
              <input type="radio" value="expense" {...register('type')} />
              <span className={typeWatch === 'expense' ? 'type-expense' : 'type-inactive'}>Expense</span>
            </label>
            <label className="flex items-center gap-2 type-label">
              <input type="radio" value="income" {...register('type')} />
              <span className={typeWatch === 'income' ? 'type-income' : 'type-inactive'}>Income</span>
            </label>
          </div>
          <p className="form-error">{errors.type?.message}</p>

          <div className="flex gap-4">
            <div className="form-group flex-2">
              <label className="form-label">Title</label>
              <input type="text" className="form-input" placeholder="e.g. Netflix Subscription" {...register('title')} />
              <p className="form-error">{errors.title?.message}</p>
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Amount</label>
              <input type="number" step="0.01" className="form-input" placeholder="0.00" {...register('amount')} />
              <p className="form-error">{errors.amount?.message}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="form-group flex-1">
              <label className="form-label">Category</label>
              <select className="form-select" {...register('category')}>
                <option value="">Select a category...</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <p className="form-error">{errors.category?.message}</p>
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Date</label>
              <input type="date" className="form-input" {...register('date')} />
              <p className="form-error">{errors.date?.message}</p>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes (Optional)</label>
            <textarea className="form-textarea" rows="3" placeholder="Add some notes..." {...register('notes')}></textarea>
            <p className="form-error">{errors.notes?.message}</p>
          </div>

          <div className="form-group flex recurring-group">
            <input type="checkbox" id="recurring" {...register('recurring')} className="recurring-checkbox" />
            <label htmlFor="recurring" className="form-label recurring-label">This is a recurring transaction</label>
          </div>

          <button type="submit" className="btn btn-primary submit-btn">
            {editId ? 'Save Changes' : 'Save Transaction'}
          </button>

        </form>
      </div>
    </motion.div>
  );
};

export default AddTransaction;