import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function Register() {
  const location = useLocation();
  const isEdit = location.pathname === '/Edit';
  const navigate = useNavigate();
  const { currentUserName, setCurrentUser, fetchCustomerByName, registerCustomer, updateCustomer } =
    useBank();

  const [id, setId] = useState('');
  const [originalId, setOriginalId] = useState(null);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [money, setMoney] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    if (!currentUserName) {
      navigate('/');
      return;
    }
    fetchCustomerByName(currentUserName).then((customer) => {
      if (!customer) {
        navigate('/');
        return;
      }
      setId(customer.id);
      setOriginalId(customer.id);
      setFullName(customer.fullName);
      setMoney(String(customer.balance));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, currentUserName]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{9}$/.test(id)) {
      alert('ת"ז חייבת להכיל בדיוק 9 ספרות');
      return;
    }
    if (fullName.trim().length < 4) {
      alert('שם מלא חייב להכיל לפחות 4 תווים');
      return;
    }

    const changingPassword = !isEdit || password !== '' || confirmPassword !== '';
    if (changingPassword) {
      if (password.length < 6) {
        alert('ססמא חייבת להכיל לפחות 6 תווים');
        return;
      }
      if (password !== confirmPassword) {
        alert('אימות הססמא אינו תואם לססמא');
        return;
      }
    }

    const moneyNum = Number(money);
    if (money === '' || Number.isNaN(moneyNum) || moneyNum < 0 || moneyNum > 1000000) {
      alert('כסף חייב להיות מספר בין 0 ל-1,000,000');
      return;
    }

    const trimmedName = fullName.trim();

    try {
      if (isEdit) {
        const payload = { id, fullName: trimmedName, balance: moneyNum };
        if (changingPassword) payload.password = password;
        await updateCustomer(originalId, payload);
        setCurrentUser(trimmedName);
        navigate(`/${encodeURIComponent(trimmedName)}`);
      } else {
        await registerCustomer({ id, fullName: trimmedName, password, balance: moneyNum });
        alert('החשבון נוצר בהצלחה');
        navigate('/');
      }
    } catch (err) {
      alert(err.message);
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
          {isEdit ? 'ססמא חדשה (השאר ריק כדי לא לשנות)' : 'ססמא'}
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
