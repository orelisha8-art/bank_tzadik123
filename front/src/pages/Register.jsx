import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
      setPassword(customer.password);
      setConfirmPassword(customer.password);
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

    try {
      if (isEdit) {
        await updateCustomer(originalId, { id, fullName: trimmedName, password, balance: moneyNum });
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
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="relative w-full max-w-sm animate-rise overflow-hidden py-8 shadow-xl">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-l from-primary to-accent" />
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">
            {isEdit ? 'עריכת פרטים' : 'יצירת לקוח חדש'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="id">ת&quot;ז</Label>
              <Input id="id" className="h-11" value={id} onChange={(e) => setId(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fullName">שם מלא</Label>
              <Input
                id="fullName"
                className="h-11"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">ססמא</Label>
              <Input
                id="password"
                type="password"
                className="h-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="confirmPassword">אימות ססמא</Label>
              <Input
                id="confirmPassword"
                type="password"
                className="h-11"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="money">כסף</Label>
              <Input
                id="money"
                type="number"
                className="h-11"
                value={money}
                onChange={(e) => setMoney(e.target.value)}
              />
            </div>
            <Button type="submit" className="mt-2 h-11 text-base">
              {isEdit ? 'שמור' : 'create'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
