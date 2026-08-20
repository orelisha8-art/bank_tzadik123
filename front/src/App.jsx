import { Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerPage from './pages/CustomerPage';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/Edit" element={<Register />} />
      <Route path="/Admin" element={<Admin />} />
      <Route path="/:name" element={<CustomerPage />} />
    </Routes>
  );
}
