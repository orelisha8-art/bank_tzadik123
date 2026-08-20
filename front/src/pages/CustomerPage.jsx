import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function CustomerPage() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { customers, addExpense, setCurrentUserId } = useBank();
  const [showAction, setShowAction] = useState(false);
  const [amount, setAmount] = useState('');
  const [company, setCompany] = useState('');

  const customer = customers.find((c) => c.fullName === decodeURIComponent(name));

  useEffect(() => {
    if (customer) setCurrentUserId(customer.id);
  }, [customer, setCurrentUserId]);

  if (!customer) {
    return <Navigate to="/" replace />;
  }

  const handleBalance = () => {
    alert(`היתרה שלך היא: ${customer.balance} ש"ח`);
  };

  const handleConfirmAction = () => {
    addExpense(customer.id, { company, amount: Number(amount) });
    setAmount('');
    setCompany('');
    setShowAction(false);
  };

  const handleExit = () => {
    setCurrentUserId(null);
    navigate('/');
  };

  return (
    <div className="page centered">
      <div className="card">
        <h1>שלום, {customer.fullName}</h1>
        <div className="button-row">
          <button onClick={handleBalance}>Balance</button>
          <button onClick={() => setShowAction((prev) => !prev)}>Action</button>
          <button onClick={() => navigate('/Edit')}>Edit</button>
          <button onClick={handleExit}>EXIT</button>
        </div>

        {showAction && (
          <div className="action-panel">
            <input
              type="number"
              placeholder="סכום"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <input
              type="text"
              placeholder="שם חברה"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <button onClick={handleConfirmAction}>אישור רכישה</button>
          </div>
        )}
      </div>
    </div>
  );
}
