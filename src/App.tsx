import { useState, useMemo, useCallback } from "react";
import { cn } from "./utils/cn";

// Types
interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: "income" | "expense";
}

interface Budget {
  category: string;
  limit: number;
  spent: number;
}

interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  color: string;
}

const CATEGORIES = [
  "Housing", "Food", "Transportation", "Utilities", 
  "Healthcare", "Entertainment", "Shopping", "Education", "Other"
];

// Generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Initial demo data
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: "1", date: "2025-01-15", description: "Salary", amount: 5000, category: "Income", type: "income" },
  { id: "2", date: "2025-01-14", description: "Rent Payment", amount: 1500, category: "Housing", type: "expense" },
  { id: "3", date: "2025-01-13", description: "Grocery Store", amount: 125.50, category: "Food", type: "expense" },
  { id: "4", date: "2025-01-12", description: "Gas Station", amount: 45.00, category: "Transportation", type: "expense" },
  { id: "5", date: "2025-01-11", description: "Electric Bill", amount: 89.99, category: "Utilities", type: "expense" },
  { id: "6", date: "2025-01-10", description: "Netflix Subscription", amount: 15.99, category: "Entertainment", type: "expense" },
  { id: "7", date: "2025-01-09", description: "Amazon Purchase", amount: 67.89, category: "Shopping", type: "expense" },
  { id: "8", date: "2025-01-08", description: "Freelance Project", amount: 800, category: "Income", type: "income" },
];

const INITIAL_BUDGETS: Budget[] = [
  { category: "Food", limit: 500, spent: 320 },
  { category: "Transportation", limit: 200, spent: 145 },
  { category: "Entertainment", limit: 150, spent: 89 },
  { category: "Shopping", limit: 300, spent: 267 },
  { category: "Utilities", limit: 200, spent: 189 },
];

const INITIAL_GOALS: SavingsGoal[] = [
  { id: "1", name: "Emergency Fund", target: 10000, current: 4500, color: "from-green-500 to-teal-500" },
  { id: "2", name: "Vacation", target: 3000, current: 1200, color: "from-blue-500 to-cyan-500" },
  { id: "3", name: "New Laptop", target: 2000, current: 800, color: "from-purple-500 to-pink-500" },
];

// Chart Components
function SpendingChart({ transactions }: { transactions: Transaction[] }) {
  const expenses = useMemo(() => {
    return transactions
      .filter(t => t.type === "expense")
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
  }, [transactions]);

  const total = Object.values(expenses).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(expenses).sort((a, b) => b[1] - a[1]);

  const colors = [
    "bg-rose-500", "bg-amber-500", "bg-emerald-500", "bg-cyan-500",
    "bg-violet-500", "bg-pink-500", "bg-sky-500", "bg-orange-500", "bg-teal-500"
  ];

  return (
    <div className="space-y-4">
      {/* Bar Chart */}
      <div className="flex h-40 items-end gap-2">
        {sorted.slice(0, 6).map(([category, amount], i) => (
          <div key={category} className="flex-1 flex flex-col items-center gap-2">
            <div 
              className={cn("w-full rounded-t-lg transition-all duration-500", colors[i % colors.length])}
              style={{ height: `${(amount / total) * 100}%` }}
            />
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        {sorted.slice(0, 6).map(([category, amount], i) => (
          <div key={category} className="flex items-center gap-2">
            <div className={cn("h-3 w-3 rounded-full", colors[i % colors.length])} />
            <span className="text-slate-400 truncate">{category}</span>
            <span className="ml-auto font-medium text-slate-300">${amount.toFixed(0)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BudgetProgress({ budgets }: { budgets: Budget[] }) {
  return (
    <div className="space-y-3">
      {budgets.map((budget) => {
        const percentage = (budget.spent / budget.limit) * 100;
        const isOver = percentage > 100;
        
        return (
          <div key={budget.category}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-slate-300">{budget.category}</span>
              <span className={cn("font-medium", isOver ? "text-rose-400" : "text-slate-400")}>
                ${budget.spent} / ${budget.limit}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-700">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  isOver ? "bg-gradient-to-r from-rose-500 to-pink-600" : "bg-gradient-to-r from-emerald-500 to-cyan-500"
                )}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Modal Component
function Modal({ isOpen, onClose, title, children }: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  children: React.ReactNode 
}) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-slate-800 p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-slate-700 text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Main App
export function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useState<Budget[]>(INITIAL_BUDGETS);
  const [goals, setGoals] = useState<SavingsGoal[]>(INITIAL_GOALS);
  const [activeTab, setActiveTab] = useState<"dashboard" | "transactions" | "budgets" | "goals">("dashboard");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [addType, setAddType] = useState<"income" | "expense">("expense");
  
  // Form state
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category: CATEGORIES[0],
    date: new Date().toISOString().split("T")[0],
  });

  const [goalData, setGoalData] = useState({
    name: "",
    target: "",
    current: "0",
  });

  // Computed values
  const totals = useMemo(() => {
    const income = transactions
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  // Handlers
  const handleAddTransaction = useCallback(() => {
    if (!formData.description || !formData.amount) return;
    
    const newTransaction: Transaction = {
      id: generateId(),
      date: formData.date,
      description: formData.description,
      amount: parseFloat(formData.amount),
      category: formData.category,
      type: addType,
    };

    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update budget if expense
    if (addType === "expense") {
      setBudgets(prev => prev.map(b => 
        b.category === formData.category 
          ? { ...b, spent: b.spent + parseFloat(formData.amount) }
          : b
      ));
    }
    
    setFormData({
      description: "",
      amount: "",
      category: CATEGORIES[0],
      date: new Date().toISOString().split("T")[0],
    });
    setShowAddModal(false);
  }, [formData, addType, budgets]);

  const handleAddGoal = useCallback(() => {
    if (!goalData.name || !goalData.target) return;
    
    const colors = [
      "from-green-500 to-teal-500",
      "from-blue-500 to-cyan-500", 
      "from-purple-500 to-pink-500",
      "from-amber-500 to-orange-500",
      "from-rose-500 to-pink-600",
    ];
    
    const newGoal: SavingsGoal = {
      id: generateId(),
      name: goalData.name,
      target: parseFloat(goalData.target),
      current: parseFloat(goalData.current) || 0,
      color: colors[goals.length % colors.length],
    };

    setGoals(prev => [...prev, newGoal]);
    setGoalData({ name: "", target: "", current: "0" });
    setShowGoalModal(false);
  }, [goalData, goals]);

  const handleDeleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleDeleteGoal = useCallback((id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  }, []);

  const handleAddToGoal = useCallback((goalId: string, amount: number) => {
    setGoals(prev => prev.map(g => 
      g.id === goalId 
        ? { ...g, current: Math.min(g.current + amount, g.target) }
        : g
    ));
  }, []);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="bg-slate-900/50 border-b border-slate-800 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 text-xl">
                💰
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">FinanceFlow</h1>
                <p className="text-xs text-slate-400">Personal Finance Dashboard</p>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="hidden items-center gap-6 md:flex">
              <div className="text-right">
                <p className="text-xs text-slate-400">Balance</p>
                <p className={cn("text-lg font-bold", totals.balance >= 0 ? "text-emerald-400" : "text-rose-400")}>
                  {formatCurrency(totals.balance)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Income</p>
                <p className="text-lg font-bold text-emerald-400">{formatCurrency(totals.income)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Expenses</p>
                <p className="text-lg font-bold text-rose-400">{formatCurrency(totals.expenses)}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="mx-auto max-w-7xl px-4 py-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: "dashboard", label: "Dashboard", icon: "📊" },
            { id: "transactions", label: "Transactions", icon: "💳" },
            { id: "budgets", label: "Budgets", icon: "📈" },
            { id: "goals", label: "Savings Goals", icon: "🎯" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all",
                activeTab === tab.id
                  ? "bg-gradient-to-r from-violet-600 to-pink-600 text-white"
                  : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pb-8">
        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Balance Card */}
            <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 p-6 text-white lg:col-span-1">
              <p className="text-violet-200">Total Balance</p>
              <p className="mt-2 text-4xl font-bold">{formatCurrency(totals.balance)}</p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <p className="text-violet-200 text-xs">Income</p>
                  <p className="font-semibold">{formatCurrency(totals.income)}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <p className="text-violet-200 text-xs">Expenses</p>
                  <p className="font-semibold">{formatCurrency(totals.expenses)}</p>
                </div>
              </div>
            </div>

            {/* Spending Chart */}
            <div className="rounded-2xl bg-slate-900 p-6 lg:col-span-2">
              <h3 className="mb-4 text-lg font-semibold text-white">Spending by Category</h3>
              <SpendingChart transactions={transactions} />
            </div>

            {/* Recent Transactions */}
            <div className="rounded-2xl bg-slate-900 p-6 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
                <button 
                  onClick={() => setActiveTab("transactions")}
                  className="text-sm text-violet-400 hover:text-violet-300"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3">
                {recentTransactions.map((t) => (
                  <div 
                    key={t.id}
                    className="flex items-center justify-between rounded-xl bg-slate-800/50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full text-lg",
                        t.type === "income" ? "bg-emerald-500/20" : "bg-rose-500/20"
                      )}>
                        {t.type === "income" ? "💵" : "🛒"}
                      </div>
                      <div>
                        <p className="font-medium text-white">{t.description}</p>
                        <p className="text-xs text-slate-400">{t.category} • {new Date(t.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <p className={cn(
                      "font-semibold",
                      t.type === "income" ? "text-emerald-400" : "text-rose-400"
                    )}>
                      {t.type === "income" ? "+" : "-"}${t.amount.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Savings Goals Preview */}
            <div className="rounded-2xl bg-slate-900 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Savings Goals</h3>
                <button 
                  onClick={() => setActiveTab("goals")}
                  className="text-sm text-violet-400 hover:text-violet-300"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-3">
                {goals.slice(0, 3).map((goal) => (
                  <div key={goal.id} className="rounded-xl bg-slate-800/50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{goal.name}</span>
                      <span className="text-xs text-slate-400">
                        {((goal.current / goal.target) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                      <div 
                        className={cn("h-full rounded-full bg-gradient-to-r", goal.color)}
                        style={{ width: `${(goal.current / goal.target) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === "transactions" && (
          <div className="space-y-6">
            {/* Add Transaction Button */}
            <div className="flex gap-3">
              <button
                onClick={() => { setAddType("expense"); setShowAddModal(true); }}
                className="flex-1 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 py-3 font-semibold text-white transition-all hover:scale-[1.02]"
              >
                + Add Expense
              </button>
              <button
                onClick={() => { setAddType("income"); setShowAddModal(true); }}
                className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 py-3 font-semibold text-white transition-all hover:scale-[1.02]"
              >
                + Add Income
              </button>
            </div>

            {/* Transaction List */}
            <div className="rounded-2xl bg-slate-900 p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">All Transactions</h3>
              <div className="space-y-2">
                {transactions
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((t) => (
                    <div 
                      key={t.id}
                      className="flex items-center justify-between rounded-xl bg-slate-800/50 p-4 transition-all hover:bg-slate-800"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-full text-xl",
                          t.type === "income" ? "bg-emerald-500/20" : "bg-rose-500/20"
                        )}>
                          {t.type === "income" ? "💵" : "🛒"}
                        </div>
                        <div>
                          <p className="font-medium text-white">{t.description}</p>
                          <p className="text-sm text-slate-400">
                            {t.category} • {new Date(t.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className={cn(
                          "text-lg font-bold",
                          t.type === "income" ? "text-emerald-400" : "text-rose-400"
                        )}>
                          {t.type === "income" ? "+" : "-"}${t.amount.toFixed(2)}
                        </p>
                        <button
                          onClick={() => handleDeleteTransaction(t.id)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-700 hover:text-rose-400"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Budgets Tab */}
        {activeTab === "budgets" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl bg-slate-900 p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">Monthly Budgets</h3>
              <BudgetProgress budgets={budgets} />
            </div>
            
            <div className="rounded-2xl bg-slate-900 p-6">
              <h3 className="mb-4 text-lg font-semibold text-white">Budget Tips</h3>
              <div className="space-y-4">
                <div className="rounded-xl bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 p-4 border border-emerald-500/20">
                  <h4 className="font-semibold text-emerald-400">💡 Good Job!</h4>
                  <p className="mt-1 text-sm text-slate-400">
                    Your entertainment spending is under budget. Keep it up!
                  </p>
                </div>
                <div className="rounded-xl bg-gradient-to-r from-rose-500/10 to-pink-500/10 p-4 border border-rose-500/20">
                  <h4 className="font-semibold text-rose-400">⚠️ Watch Out!</h4>
                  <p className="mt-1 text-sm text-slate-400">
                    You've used 89% of your shopping budget. Consider reducing spending in this category.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800 p-4">
                  <h4 className="font-semibold text-white">📊 Monthly Summary</h4>
                  <p className="mt-1 text-sm text-slate-400">
                    Total Budget: ${budgets.reduce((a, b) => a + b.limit, 0)}<br />
                    Total Spent: ${budgets.reduce((a, b) => a + b.spent, 0)}<br />
                    Remaining: ${budgets.reduce((a, b) => a + b.limit, 0) - budgets.reduce((a, b) => a + b.spent, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Goals Tab */}
        {activeTab === "goals" && (
          <div className="space-y-6">
            <button
              onClick={() => setShowGoalModal(true)}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 py-3 font-semibold text-white transition-all hover:scale-[1.02]"
            >
              + Add New Goal
            </button>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {goals.map((goal) => (
                <div key={goal.id} className="group relative rounded-2xl bg-slate-900 p-6 transition-all hover:scale-[1.02]">
                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 opacity-0 transition-all hover:bg-slate-800 hover:text-rose-400 group-hover:opacity-100"
                  >
                    🗑️
                  </button>
                  
                  <div className={cn(
                    "mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl",
                    goal.color
                  )}>
                    🎯
                  </div>
                  
                  <h3 className="text-xl font-semibold text-white">{goal.name}</h3>
                  
                  <p className="mt-1 text-2xl font-bold text-white">
                    ${goal.current.toLocaleString()}
                    <span className="text-lg font-normal text-slate-400">
                      {" "}/ ${goal.target.toLocaleString()}
                    </span>
                  </p>
                  
                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
                    <div 
                      className={cn("h-full rounded-full bg-gradient-to-r transition-all", goal.color)}
                      style={{ width: `${(goal.current / goal.target) * 100}%` }}
                    />
                  </div>
                  
                  <p className="mt-3 text-sm text-slate-400">
                    {((goal.current / goal.target) * 100).toFixed(1)}% complete
                  </p>
                  
                  {goal.current < goal.target && (
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => handleAddToGoal(goal.id, 50)}
                        className="flex-1 rounded-lg bg-slate-800 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700"
                      >
                        +$50
                      </button>
                      <button
                        onClick={() => handleAddToGoal(goal.id, 100)}
                        className="flex-1 rounded-lg bg-slate-800 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700"
                      >
                        +$100
                      </button>
                    </div>
                  )}
                  
                  {goal.current >= goal.target && (
                    <div className="mt-4 rounded-lg bg-emerald-500/20 py-2 text-center text-sm font-medium text-emerald-400">
                      🎉 Goal Reached!
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Add Transaction Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title={`Add ${addType === "income" ? "Income" : "Expense"}`}>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="e.g., Grocery shopping"
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Amount</label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              placeholder="0.00"
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <button
            onClick={handleAddTransaction}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 py-3 font-semibold text-white transition-all hover:scale-[1.02]"
          >
            Add Transaction
          </button>
        </div>
      </Modal>

      {/* Add Goal Modal */}
      <Modal isOpen={showGoalModal} onClose={() => setShowGoalModal(false)} title="Add Savings Goal">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Goal Name</label>
            <input
              type="text"
              value={goalData.name}
              onChange={(e) => setGoalData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., New Car"
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Target Amount</label>
            <input
              type="number"
              value={goalData.target}
              onChange={(e) => setGoalData(prev => ({ ...prev, target: e.target.value }))}
              placeholder="0.00"
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-400">Current Savings (optional)</label>
            <input
              type="number"
              value={goalData.current}
              onChange={(e) => setGoalData(prev => ({ ...prev, current: e.target.value }))}
              placeholder="0.00"
              className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <button
            onClick={handleAddGoal}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 py-3 font-semibold text-white transition-all hover:scale-[1.02]"
          >
            Create Goal
          </button>
        </div>
      </Modal>
    </div>
  );
}
