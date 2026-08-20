import { createContext, useContext, useState } from 'react';

const CURRENT_USER_KEY = 'bank_current_user_name';

const BankContext = createContext(null);

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.error) || 'שגיאה בשרת');
  }
  return data;
}

export function BankProvider({ children }) {
  const [currentUserName, setCurrentUserName] = useState(
    () => localStorage.getItem(CURRENT_USER_KEY) || null,
  );

  const setCurrentUser = (name) => {
    setCurrentUserName(name);
    if (name) localStorage.setItem(CURRENT_USER_KEY, name);
    else localStorage.removeItem(CURRENT_USER_KEY);
  };

  const login = (username, password) =>
    apiFetch('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });

  const fetchCustomers = () => apiFetch('/api/customers');

  const fetchCustomerByName = async (name) => {
    const all = await fetchCustomers();
    return all.find((c) => c.fullName === name) || null;
  };

  const registerCustomer = (customer) =>
    apiFetch('/api/customers', { method: 'POST', body: JSON.stringify(customer) });

  const updateCustomer = (originalId, updates) =>
    apiFetch(`/api/customers?id=${encodeURIComponent(originalId)}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

  const deleteCustomer = (id) =>
    apiFetch(`/api/customers?id=${encodeURIComponent(id)}`, { method: 'DELETE' });

  const addExpense = (customerId, expense) =>
    apiFetch('/api/expenses', {
      method: 'POST',
      body: JSON.stringify({ customerId, ...expense }),
    });

  const deleteExpense = (customerId, index) =>
    apiFetch(`/api/expenses?customerId=${encodeURIComponent(customerId)}&index=${index}`, {
      method: 'DELETE',
    });

  const addIncome = (customerId, income) =>
    apiFetch('/api/income', {
      method: 'POST',
      body: JSON.stringify({ customerId, ...income }),
    });

  const deleteIncome = (customerId, index) =>
    apiFetch(`/api/income?customerId=${encodeURIComponent(customerId)}&index=${index}`, {
      method: 'DELETE',
    });

  const value = {
    currentUserName,
    setCurrentUser,
    login,
    fetchCustomers,
    fetchCustomerByName,
    registerCustomer,
    updateCustomer,
    deleteCustomer,
    addExpense,
    deleteExpense,
    addIncome,
    deleteIncome,
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useBank() {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error('useBank must be used within a BankProvider');
  return ctx;
}
