import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="relative w-full max-w-sm animate-rise overflow-hidden py-8 shadow-xl">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-l from-primary to-accent" />
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">התחברות למערכת</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">שם משתמש</Label>
              <Input
                id="username"
                className="h-11"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
            <Button type="submit" className="mt-2 h-11 text-base">
              התחבר
            </Button>
            <Link to="/register" className="text-center text-sm font-semibold text-primary hover:underline">
              Create new user
            </Link>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
