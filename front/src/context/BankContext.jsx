import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'bank_customers';
const CURRENT_USER_KEY = 'bank_current_user_id';

const BankContext = createContext(null);

function loadCustomers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function BankProvider({ children }) {
  const [customers, setCustomers] = useState(loadCustomers);
  const [currentUserId, setCurrentUserId] = useState(
    () => localStorage.getItem(CURRENT_USER_KEY) || null,
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    if (currentUserId) localStorage.setItem(CURRENT_USER_KEY, currentUserId);
    else localStorage.removeItem(CURRENT_USER_KEY);
  }, [currentUserId]);

  const addCustomer = (customer) => setCustomers((prev) => [...prev, customer]);

  const updateCustomer = (id, updates) =>
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));

  const deleteCustomer = (id) => setCustomers((prev) => prev.filter((c) => c.id !== id));

  const addExpense = (id, expense) =>
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, expenses: [...c.expenses, expense] } : c)),
    );

  const deleteExpense = (id, expenseIndex) =>
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, expenses: c.expenses.filter((_, i) => i !== expenseIndex) }
          : c,
      ),
    );

  const currentUser = customers.find((c) => c.id === currentUserId) || null;

  const value = {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addExpense,
    deleteExpense,
    currentUserId,
    setCurrentUserId,
    currentUser,
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useBank() {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error('useBank must be used within a BankProvider');
  return ctx;
}
