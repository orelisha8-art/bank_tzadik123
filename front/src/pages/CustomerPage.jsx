import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useBank } from '../context/BankContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="spinner" aria-label="טוען" />
      </div>
    );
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
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="relative w-full max-w-sm animate-rise overflow-hidden py-8 shadow-xl">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-l from-primary to-accent" />
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">שלום, {customer.fullName}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2.5">
            <Button className="h-11 bg-accent text-accent-foreground hover:bg-accent/85" onClick={handleBalance}>
              Balance
            </Button>
            <Button className="h-11" onClick={() => setShowAction((prev) => !prev)}>
              Action
            </Button>
            <Button variant="outline" className="h-11" onClick={() => navigate('/Edit')}>
              Edit
            </Button>
            <Button
              variant="outline"
              className="h-11 border-destructive/40 text-destructive hover:bg-destructive/10"
              onClick={handleExit}
            >
              EXIT
            </Button>
          </div>

          {showAction && (
            <div className="animate-rise flex flex-col gap-3 border-t border-dashed pt-4">
              <Input
                type="number"
                placeholder="סכום"
                className="h-11"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Input
                type="text"
                placeholder="שם חברה"
                className="h-11"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
              <Button className="h-11" onClick={handleConfirmAction}>
                אישור רכישה
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
