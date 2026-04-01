export const calculateDashboardMetrics = (transactions, monthlyBudget = 0) => {
  let totalIncome = 0;
  let totalExpenses = 0;
  const categorySpending = {};

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  let thisMonthExpenses = 0;

  transactions.forEach(t => {
    const amount = Number(t.amount);
    if (t.type === 'income') {
      totalIncome += amount;
    } else {
      totalExpenses += amount;
      categorySpending[t.category] = (categorySpending[t.category] || 0) + amount;
      
      const d = new Date(t.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        thisMonthExpenses += amount;
      }
    }
  });

  const netBalance = totalIncome - totalExpenses;

  let topCategory = 'None';
  let maxSpent = 0;
  Object.keys(categorySpending).forEach(cat => {
    if (categorySpending[cat] > maxSpent) {
      maxSpent = categorySpending[cat];
      topCategory = cat;
    }
  });

  const remainingBudget = monthlyBudget - thisMonthExpenses;
  const budgetPercentUsed = monthlyBudget > 0 ? Math.min((thisMonthExpenses / monthlyBudget) * 100, 100) : 0;

  return { totalIncome, totalExpenses, netBalance, topCategory, maxSpent, thisMonthExpenses, remainingBudget, budgetPercentUsed };
};
