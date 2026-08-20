import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function Admin() {
  const { customers, deleteCustomer, deleteExpense } = useBank();
  const [selectedId, setSelectedId] = useState(null);
  const navigate = useNavigate();

  const selected = customers.find((c) => c.id === selectedId) || null;

  const handleDeleteCustomer = () => {
    deleteCustomer(selected.id);
    setSelectedId(null);
  };

  return (
    <div className="page">
      <div className="admin-header">
        <h1>עמוד בנקאי</h1>
        <span className="badge">לקוחות: {customers.length}</span>
        <button onClick={() => navigate('/')}>יציאה</button>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>שם</th>
            <th>ת&quot;ז</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.fullName}</td>
              <td>{c.id}</td>
              <td>
                <button className="details-btn" onClick={() => setSelectedId(c.id)}>
                  הצג פרטים
                </button>
              </td>
            </tr>
          ))}
          {customers.length === 0 && (
            <tr>
              <td colSpan={3}>אין לקוחות רשומים</td>
            </tr>
          )}
        </tbody>
      </table>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelectedId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>
              {selected.fullName} — {selected.id}
            </h2>
            <p>יתרה: {selected.balance} ש&quot;ח</p>
            <h3>פעולות</h3>
            {selected.expenses.length === 0 && <p>אין פעולות</p>}
            <ul className="expense-list">
              {selected.expenses.map((exp, i) => (
                <li key={i}>
                  <span>{exp.company}</span>
                  <span>{exp.amount}</span>
                  <button className="x-btn" onClick={() => deleteExpense(selected.id, i)}>
                    X
                  </button>
                </li>
              ))}
            </ul>
            <button className="danger" onClick={handleDeleteCustomer}>
              ביטול
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
