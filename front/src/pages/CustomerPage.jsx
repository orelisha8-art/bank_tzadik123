import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function CustomerPage() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { fetchCustomerByName, addExpense, setCurrentUser } = useBank();
  const [customer, setCustomer] = useState(undefined);
  const [showAction, setShowAction] = useState(false);
  const [amount, setAmount] = useState('');
  const [company, setCompany] = useState('');

  const decodedName = decodeURIComponent(name);

  useEffect(() => {
    let active = true;
    fetchCustomerByName(decodedName).then((c) => {
      if (active) setCustomer(c);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decodedName]);

  useEffect(() => {
    if (customer) setCurrentUser(customer.fullName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer]);

  if (customer === undefined) {
    return <div className="page centered">טוען...</div>;
  }
  if (customer === null) {
    return <Navigate to="/" replace />;
  }

  const handleBalance = () => {
    alert(`היתרה שלך היא: ${customer.balance} ש"ח`);
  };

  const handleConfirmAction = async () => {
    const updated = await addExpense(customer.id, { company, amount: Number(amount) });
    setCustomer(updated);
    setAmount('');
    setCompany('');
    setShowAction(false);
  };

  const handleExit = () => {
    setCurrentUser(null);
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
