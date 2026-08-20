import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { customers, setCurrentUserId } = useBank();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    if (username === 'ADMIN' && password === 'ADMIN') {
      navigate('/Admin');
      return;
    }

    const customer = customers.find(
      (c) => c.fullName === username && c.password === password,
    );

    if (!customer) {
      alert('שם משתמש או ססמא שגויים');
      return;
    }

    setCurrentUserId(customer.id);
    navigate(`/${encodeURIComponent(customer.fullName)}`);
  };

  return (
    <div className="page centered">
      <form className="card" onSubmit={handleLogin}>
        <h1>התחברות למערכת</h1>
        <label>
          שם משתמש
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label>
          ססמא
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit">התחבר</button>
        <Link className="link" to="/register">
          Create new user
        </Link>
      </form>
    </div>
  );
}
