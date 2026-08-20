import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function Register() {
  const location = useLocation();
  const isEdit = location.pathname === '/Edit';
  const navigate = useNavigate();
  const { customers, addCustomer, updateCustomer, currentUser, setCurrentUserId } = useBank();

  const [id, setId] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [money, setMoney] = useState('');

  useEffect(() => {
    if (isEdit && !currentUser) {
      navigate('/');
      return;
    }
    if (isEdit && currentUser) {
      setId(currentUser.id);
      setFullName(currentUser.fullName);
      setPassword(currentUser.password);
      setConfirmPassword(currentUser.password);
      setMoney(String(currentUser.balance));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, currentUser?.id]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!/^\d{9}$/.test(id)) {
      alert('ת"ז חייבת להכיל בדיוק 9 ספרות');
      return;
    }
    if (fullName.trim().length < 4) {
      alert('שם מלא חייב להכיל לפחות 4 תווים');
      return;
    }
    if (password.length < 6) {
      alert('ססמא חייבת להכיל לפחות 6 תווים');
      return;
    }
    if (password !== confirmPassword) {
      alert('אימות הססמא אינו תואם לססמא');
      return;
    }
    const moneyNum = Number(money);
    if (money === '' || Number.isNaN(moneyNum) || moneyNum < 0 || moneyNum > 1000000) {
      alert('כסף חייב להיות מספר בין 0 ל-1,000,000');
      return;
    }

    const trimmedName = fullName.trim();
    const idTaken = customers.some(
      (c) => c.id === id && (!isEdit || c.id !== currentUser.id),
    );
    if (idTaken) {
      alert('ת"ז זו כבר קיימת במערכת');
      return;
    }
    const nameTaken = customers.some(
      (c) => c.fullName === trimmedName && (!isEdit || c.id !== currentUser.id),
    );
    if (nameTaken) {
      alert('שם המשתמש כבר קיים במערכת');
      return;
    }

    if (isEdit) {
      updateCustomer(currentUser.id, {
        id,
        fullName: trimmedName,
        password,
        balance: moneyNum,
      });
      setCurrentUserId(id);
      navigate(`/${encodeURIComponent(trimmedName)}`);
    } else {
      addCustomer({ id, fullName: trimmedName, password, balance: moneyNum, expenses: [] });
      alert('החשבון נוצר בהצלחה');
      navigate('/');
    }
  };

  return (
    <div className="page centered">
      <form className="card" onSubmit={handleSubmit}>
        <h1>{isEdit ? 'עריכת פרטים' : 'יצירת לקוח חדש'}</h1>
        <label>
          ת&quot;ז
          <input value={id} onChange={(e) => setId(e.target.value)} />
        </label>
        <label>
          שם מלא
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </label>
        <label>
          ססמא
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label>
          אימות ססמא
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>
        <label>
          כסף
          <input type="number" value={money} onChange={(e) => setMoney(e.target.value)} />
        </label>
        <button type="submit">{isEdit ? 'שמור' : 'create'}</button>
      </form>
    </div>
  );
}
