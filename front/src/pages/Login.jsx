import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, setCurrentUser } = useBank();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const result = await login(username, password);
      if (result.isAdmin) {
        navigate('/Admin');
        return;
      }
      setCurrentUser(result.fullName);
      navigate(`/${encodeURIComponent(result.fullName)}`);
    } catch {
      alert('שם משתמש או ססמא שגויים');
    }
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
